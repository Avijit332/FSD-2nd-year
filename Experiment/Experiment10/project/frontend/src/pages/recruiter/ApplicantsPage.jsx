import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Sparkles,
  Users,
  Save,
  Search,
  Eye,
} from 'lucide-react';
import api, { downloadProtectedPdf, getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import AnalysisReport from '../../components/shared/AnalysisReport';
import {
  formatDate,
  formatFileSize,
  getInitials,
  getScoreColor,
  STATUS_BADGE_VARIANT,
  STATUS_LABELS,
} from '../../utils/formatters';

const STATUS_OPTIONS = ['applied', 'shortlisted', 'selected', 'rejected'];

export default function ApplicantsPage() {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Draft status/note map keyed by application ID
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [analyzingId, setAnalyzingId] = useState('');
  const [reviewingAppId, setReviewingAppId] = useState(null);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      const list = res.data.data.applicants || [];
      setJob(res.data.data.job);
      setApplicants(list);

      const initialDrafts = {};
      for (const app of list) {
        initialDrafts[app._id] = {
          status: app.status,
          recruiterNote: app.recruiterNote || '',
        };
      }
      setDrafts(initialDrafts);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load applicants.'));
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const counts = useMemo(() => {
    const map = { all: applicants.length, applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
    for (const app of applicants) {
      if (map[app.status] !== undefined) map[app.status] += 1;
    }
    return map;
  }, [applicants]);

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applicants.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        app.student?.name,
        app.student?.email,
        app.studentProfile?.rollNumber,
        app.studentProfile?.branch,
        ...(app.studentProfile?.skills || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [applicants, statusFilter, searchQuery]);

  const reviewingApp = useMemo(
    () => applicants.find((a) => a._id === reviewingAppId) || null,
    [applicants, reviewingAppId]
  );

  const updateDraft = (appId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [appId]: {
        ...prev[appId],
        [field]: value,
      },
    }));
  };

  const handleSaveStatus = async (app, explicitStatus) => {
    const currentDraft = drafts[app._id] || { status: app.status, recruiterNote: app.recruiterNote || '' };
    const statusToSave = explicitStatus || currentDraft.status;
    const noteToSave = currentDraft.recruiterNote ?? app.recruiterNote ?? '';

    setSavingId(app._id);
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/applications/${app._id}/status`, {
        status: statusToSave,
        recruiterNote: noteToSave,
      });
      const updated = res.data.data.application;
      setApplicants((prev) =>
        prev.map((item) =>
          item._id === app._id
            ? { ...item, status: updated.status, recruiterNote: updated.recruiterNote }
            : item
        )
      );
      updateDraft(app._id, 'status', updated.status);
      updateDraft(app._id, 'recruiterNote', updated.recruiterNote || '');
      setFeedback(`Updated ${app.student?.name || 'candidate'} to "${STATUS_LABELS[updated.status]}".`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setSavingId('');
    }
  };

  const handleDownloadResume = async (app) => {
    setError('');
    try {
      await downloadProtectedPdf(
        `/students/resume/download?applicationId=${app._id}`,
        app.resumeSnapshot?.originalName || 'applicant-resume.pdf'
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not download applicant resume.'));
    }
  };

  const handleAnalyzeApplicant = async (app) => {
    setAnalyzingId(app._id);
    setError('');
    setFeedback('');
    try {
      const res = await api.post(`/ai/analyze-application/${app._id}`);
      const analysis = res.data.data.analysis;
      setApplicants((prev) =>
        prev.map((item) => (item._id === app._id ? { ...item, aiAnalysis: analysis } : item))
      );
      setFeedback(
        `AI match analysis completed for ${app.student?.name || 'candidate'}: ${analysis.matchScore}/100.`
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'AI analysis failed.'));
    } finally {
      setAnalyzingId('');
    }
  };

  return (
    <DashboardLayout
      title={job ? job.title : 'Applicants'}
      subtitle={
        job
          ? `${job.company?.companyName || ''} · ${applicants.length} total applicant${
              applicants.length !== 1 ? 's' : ''
            }`
          : 'Candidate review pipeline'
      }
      actions={
        <Link to="/recruiter/jobs">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Postings
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
        <Alert variant="info">
          <strong>Human review required:</strong> Gemini AI scores are advisory indicators only — candidates are never automatically rejected based on AI scores.
        </Alert>

        {error && <Alert variant="error">{error}</Alert>}
        {feedback && <Alert variant="success">{feedback}</Alert>}

        {loading ? (
          <Spinner label="Loading candidates..." />
        ) : applicants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applicants for this posting yet"
            description="When eligible students apply, their academic details, resumes, and AI match scores will appear here."
          />
        ) : (
          <Card className="overflow-hidden">
            {/* Filter tabs & search bar */}
            <div className="px-5 py-3.5 border-b border-[#DCE7E3] bg-[#F8FAF9] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter candidates by status">
                {['all', ...STATUS_OPTIONS].map((key) => {
                  const active = statusFilter === key;
                  const label = key === 'all' ? 'All' : STATUS_LABELS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(key)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#123F3B] text-white'
                          : 'text-[#526561] hover:bg-[#E8F2EF] hover:text-[#123F3B]'
                      }`}
                    >
                      {label}
                      <span
                        className={`rounded px-1.5 py-0.2 tabular-nums text-[10.5px] ${
                          active ? 'bg-white/20 text-white' : 'bg-[#E3ECE8] text-[#4E5F5B]'
                        }`}
                      >
                        {counts[key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#71817D]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search candidates"
                  placeholder="Search name, branch, skill..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7E3] bg-white pl-8.5 pr-3 py-1.5 text-xs text-[#1F302E] placeholder:text-[#8A9995] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
                />
              </div>
            </div>

            {/* Enterprise applicant table */}
            {filteredApplicants.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#71817D]">
                No candidates match your current filter.
              </div>
            ) : (
              <div className="table-wrapper" tabIndex={0} role="region" aria-label="Applicant tracking table">
                <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE7E3] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#526561]">
                      <th className="px-5 py-3">Candidate</th>
                      <th className="px-5 py-3">Academics</th>
                      <th className="px-5 py-3">Match Score</th>
                      <th className="px-5 py-3">Resume</th>
                      <th className="px-5 py-3">Stage</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9F0ED]">
                    {filteredApplicants.map((app) => {
                      const profile = app.studentProfile;
                      const score = app.aiAnalysis?.matchScore;
                      const scoreMeta = typeof score === 'number' ? getScoreColor(score) : null;

                      return (
                        <tr key={app._id} className="hover:bg-[#F8FAF9] transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#E8F2EF] text-[11px] font-bold text-[#123F3B]">
                                {getInitials(app.student?.name)}
                              </span>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#123F3B] truncate">
                                  {app.student?.name || 'Student'}
                                </p>
                                <p className="text-xs text-[#71817D] truncate">
                                  {app.student?.email}
                                  {profile?.rollNumber ? ` · ${profile.rollNumber}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-xs tabular-nums">
                            <p className="font-semibold text-[#1F302E]">
                              {profile?.branch || '—'} ·{' '}
                              {typeof profile?.cgpa === 'number' ? `${profile.cgpa.toFixed(2)} CGPA` : '—'}
                            </p>
                            <p className="text-[#71817D]">
                              Class of {profile?.graduationYear || '—'} · {profile?.activeBacklogs ?? 0} backlogs
                            </p>
                          </td>

                          <td className="px-5 py-3.5">
                            {scoreMeta ? (
                              <div className="w-32">
                                <div className="flex items-center justify-between text-xs mb-1">
                                  <span className="font-semibold text-[#123F3B] tabular-nums">
                                    {score}/100
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setReviewingAppId(app._id)}
                                    className="text-[11px] font-medium text-[#167C72] hover:underline cursor-pointer"
                                  >
                                    Report
                                  </button>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#E8F2EF] overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${scoreMeta.bar}`}
                                    style={{ width: `${score}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={analyzingId === app._id}
                                onClick={() => handleAnalyzeApplicant(app)}
                                className="inline-flex items-center gap-1 rounded-md border border-[#CFE1DA] bg-[#F3F8F6] px-2.5 py-1 text-[11px] font-medium text-[#123F3B] hover:bg-[#E8F2EF] transition-colors cursor-pointer disabled:opacity-50"
                              >
                                <Sparkles className="h-3 w-3 text-[#167C72]" aria-hidden="true" />
                                {analyzingId === app._id ? 'Analyzing...' : 'Analyze'}
                              </button>
                            )}
                          </td>

                          <td className="px-5 py-3.5">
                            {app.resumeSnapshot?.hasFile ? (
                              <button
                                type="button"
                                onClick={() => handleDownloadResume(app)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#167C72] hover:text-[#123F3B] cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                PDF ({formatFileSize(app.resumeSnapshot.sizeBytes)})
                              </button>
                            ) : (
                              <span className="text-xs text-[#8A9995]">No file</span>
                            )}
                          </td>

                          <td className="px-5 py-3.5">
                            <select
                              aria-label={`Status for ${app.student?.name || 'candidate'}`}
                              value={app.status}
                              disabled={savingId === app._id}
                              onChange={(e) => handleSaveStatus(app, e.target.value)}
                              className="rounded-md border border-[#DCE7E3] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#123F3B] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15 cursor-pointer disabled:opacity-50"
                            >
                              {STATUS_OPTIONS.map((statusKey) => (
                                <option key={statusKey} value={statusKey}>
                                  {STATUS_LABELS[statusKey]}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="px-5 py-3.5 text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setReviewingAppId(app._id)}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Review
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Candidate Review Modal */}
      <Modal
        open={Boolean(reviewingApp)}
        onClose={() => setReviewingAppId(null)}
        title={reviewingApp?.student?.name || 'Candidate Review'}
        subtitle={
          reviewingApp
            ? `${reviewingApp.student?.email} · Applied ${formatDate(reviewingApp.appliedAt)}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {reviewingApp && (
          <div className="space-y-5">
            {/* Academic summary */}
            <div className="rounded-lg border border-[#DCE7E3] bg-[#F8FAF9] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[#1F302E] tabular-nums">
                <span><strong className="text-[#71817D]">Branch:</strong> {reviewingApp.studentProfile?.branch || '—'}</span>
                <span><strong className="text-[#71817D]">CGPA:</strong> {typeof reviewingApp.studentProfile?.cgpa === 'number' ? reviewingApp.studentProfile.cgpa.toFixed(2) : '—'}</span>
                <span><strong className="text-[#71817D]">Year:</strong> {reviewingApp.studentProfile?.graduationYear || '—'}</span>
                <span><strong className="text-[#71817D]">Backlogs:</strong> {reviewingApp.studentProfile?.activeBacklogs ?? 0}</span>
              </div>
              <Badge variant={STATUS_BADGE_VARIANT[reviewingApp.status]}>
                {STATUS_LABELS[reviewingApp.status]}
              </Badge>
            </div>

            {reviewingApp.studentProfile?.skills?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71817D] mb-2">
                  Declared Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {reviewingApp.studentProfile.skills.map((skill) => (
                    <Badge key={skill} variant="primary">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}

            {reviewingApp.coverNote && (
              <div className="rounded-lg border border-[#E6EFEC] bg-white px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71817D] mb-1">
                  Applicant Cover Note
                </p>
                <p className="text-[13px] text-[#384A46] leading-relaxed">{reviewingApp.coverNote}</p>
              </div>
            )}

            {/* Resume & AI report */}
            <div className="flex flex-wrap items-center gap-2.5">
              {reviewingApp.resumeSnapshot?.hasFile && (
                <Button size="sm" variant="secondary" onClick={() => handleDownloadResume(reviewingApp)}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download Resume PDF ({formatFileSize(reviewingApp.resumeSnapshot.sizeBytes)})
                </Button>
              )}
              <Button
                size="sm"
                variant="subtle"
                loading={analyzingId === reviewingApp._id}
                onClick={() => handleAnalyzeApplicant(reviewingApp)}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                {reviewingApp.aiAnalysis ? 'Re-run AI Analysis' : 'Run Gemini AI Analysis'}
              </Button>
            </div>

            {reviewingApp.aiAnalysis && <AnalysisReport analysis={reviewingApp.aiAnalysis} />}

            {/* Status & note update */}
            <div className="rounded-lg border border-[#DCE7E3] bg-[#F3F8F6] p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#123F3B]">
                Update Application Decision
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1 flex flex-col gap-1">
                  <label htmlFor="modal-status" className="text-xs font-medium text-[#1F302E]">
                    Status
                  </label>
                  <select
                    id="modal-status"
                    value={drafts[reviewingApp._id]?.status ?? reviewingApp.status}
                    onChange={(e) => updateDraft(reviewingApp._id, 'status', e.target.value)}
                    className="rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-sm font-medium text-[#123F3B] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
                  >
                    {STATUS_OPTIONS.map((k) => (
                      <option key={k} value={k}>{STATUS_LABELS[k]}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="modal-note" className="text-xs font-medium text-[#1F302E]">
                    Note (visible to student)
                  </label>
                  <input
                    id="modal-note"
                    type="text"
                    placeholder="e.g., Shortlisted for technical round on Friday"
                    value={drafts[reviewingApp._id]?.recruiterNote ?? ''}
                    onChange={(e) => updateDraft(reviewingApp._id, 'recruiterNote', e.target.value)}
                    className="rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-sm text-[#1F302E] placeholder:text-[#8A9995] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button variant="secondary" size="sm" onClick={() => setReviewingAppId(null)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  loading={savingId === reviewingApp._id}
                  onClick={() => handleSaveStatus(reviewingApp)}
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Decision
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
