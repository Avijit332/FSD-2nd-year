import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Calendar,
  Users,
  Sparkles,
  FileText,
  Send,
  Upload,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import { Textarea } from '../../components/ui/FormControls';
import Button from '../../components/ui/Button';
import { Alert, Spinner } from '../../components/ui/Feedback';
import EligibilityChecklist from '../../components/shared/EligibilityChecklist';
import AnalysisReport from '../../components/shared/AnalysisReport';
import {
  formatDate,
  formatFileSize,
  formatOpportunityType,
  formatWorkMode,
  STATUS_BADGE_VARIANT,
  STATUS_LABELS,
} from '../../utils/formatters';

export default function JobDetailsPage() {
  const { id } = useParams();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${id}`);
      setDetails(res.data.data);
      setAnalysis(
        res.data.data.latestAnalysis || res.data.data.existingApplication?.aiAnalysis || null
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load opportunity details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleAnalyze = async () => {
    setAiError('');
    setAnalyzing(true);
    try {
      const res = await api.post('/ai/analyze-resume', { jobId: id });
      setAnalysis(res.data.data.analysis);
    } catch (err) {
      setAiError(getApiErrorMessage(err, 'AI resume analysis failed.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplySuccess('');

    if (!resumeFile && !details?.studentResume) {
      setApplyError('Please upload a PDF resume (either here or on your Profile page) before applying.');
      return;
    }

    if (
      resumeFile &&
      (resumeFile.type !== 'application/pdf' || !resumeFile.name.toLowerCase().endsWith('.pdf'))
    ) {
      setApplyError('Only PDF files (.pdf) are allowed.');
      return;
    }

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      formData.append('coverNote', coverNote);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const res = await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { aiStatus, aiMessage, application } = res.data.data;
      setApplySuccess(
        aiStatus === 'completed'
          ? 'Application submitted and analyzed with Google Gemini AI.'
          : `Application submitted successfully. ${aiMessage || ''}`
      );
      if (application?.aiAnalysis) {
        setAnalysis(application.aiAnalysis);
      }
      setResumeFile(null);
      await loadJob();
    } catch (err) {
      setApplyError(getApiErrorMessage(err, 'Failed to submit application.'));
    } finally {
      setApplying(false);
    }
  };

  const job = details?.job;
  const eligibility = details?.eligibilityResult;
  const existingApplication = details?.existingApplication;
  const studentResume = details?.studentResume;

  return (
    <DashboardLayout
      title={job ? job.title : 'Opportunity Details'}
      subtitle={job?.company?.companyName || 'Review requirements, eligibility, and application status'}
      actions={
        <Link to="/student/jobs">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Jobs
          </Button>
        </Link>
      }
    >
      {loading ? (
        <Spinner label="Loading opportunity details..." />
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : !job ? (
        <Alert variant="warning">Opportunity not found.</Alert>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main role content */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="overflow-hidden">
              <div className="p-6 border-b border-[#DCE7E3]">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge variant={job.type === 'internship' ? 'info' : 'primary'}>
                    {formatOpportunityType(job.type)}
                  </Badge>
                  <Badge variant="neutral">{formatWorkMode(job.workMode)}</Badge>
                  <Badge variant={job.status === 'open' ? 'success' : 'neutral'}>
                    {job.status === 'open' ? 'Open' : 'Closed'}
                  </Badge>
                  {existingApplication && (
                    <Badge variant={STATUS_BADGE_VARIANT[existingApplication.status]}>
                      {STATUS_LABELS[existingApplication.status]}
                    </Badge>
                  )}
                </div>

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#123F3B]">
                  {job.title}
                </h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-[#526561]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1F302E]">
                    <Building2 className="h-4 w-4 text-[#71817D]" aria-hidden="true" />
                    {job.company?.companyName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#71817D]" aria-hidden="true" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="h-4 w-4 text-[#71817D]" aria-hidden="true" />
                    {job.openings} opening{job.openings > 1 ? 's' : ''}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="h-4 w-4 text-[#71817D]" aria-hidden="true" />
                    Apply by {formatDate(job.deadline)}
                  </span>
                </div>

                {job.compensation && (
                  <p className="mt-4 inline-flex items-center rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-3 py-1.5 text-[13px] font-semibold text-[#123F3B]">
                    Compensation: {job.compensation}
                  </p>
                )}
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#71817D] mb-2.5">
                    Role Description
                  </h3>
                  <p className="text-sm leading-relaxed text-[#384A46] whitespace-pre-line">
                    {job.description}
                  </p>
                </div>

                {job.requiredSkills?.length > 0 && (
                  <div className="pt-5 border-t border-[#E6EFEC]">
                    <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#71817D] mb-2.5">
                      Required Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.map((skill) => (
                        <Badge key={skill} variant="primary">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {job.company?.description && (
                  <div className="pt-5 border-t border-[#E6EFEC]">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#71817D]">
                        About {job.company.companyName}
                      </h3>
                      {job.company.website && (
                        <a
                          href={job.company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#167C72] hover:text-[#123F3B]"
                        >
                          Company Website
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-[#4F615D] leading-relaxed">{job.company.description}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* AI Match Section */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#123F3B] flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#167C72]" aria-hidden="true" />
                    Resume Match Analysis
                  </h3>
                  <p className="text-xs text-[#71817D] mt-0.5">
                    Compare your PDF resume against this role using Google Gemini.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={analyzing}
                  onClick={handleAnalyze}
                  disabled={!studentResume}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                  {analysis ? 'Re-run Analysis' : 'Analyze Resume'}
                </Button>
              </div>

              {!studentResume && (
                <Alert variant="info">
                  Upload a PDF resume on your{' '}
                  <Link to="/student/profile" className="font-semibold text-[#123F3B] underline">
                    Profile &amp; Resume
                  </Link>{' '}
                  page (or attach one when applying) to run Gemini AI analysis.
                </Alert>
              )}

              {aiError && <Alert variant="error">{aiError}</Alert>}
              {analysis && <AnalysisReport analysis={analysis} />}
            </section>
          </div>

          {/* Sticky right column: Eligibility + Apply */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-22">
            {eligibility && <EligibilityChecklist eligibilityResult={eligibility} />}

            {eligibility?.profileMissing && (
              <Link to="/student/profile" className="block">
                <Button className="w-full">Complete Student Profile</Button>
              </Link>
            )}

            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#DCE7E3] bg-[#F8FAF9]">
                <h3 className="text-[13.5px] font-semibold text-[#123F3B]">
                  {existingApplication ? 'Your Application' : 'Submit Application'}
                </h3>
              </div>

              <div className="p-5">
                {applyError && (
                  <Alert variant="error" className="mb-4">
                    {applyError}
                  </Alert>
                )}
                {applySuccess && (
                  <Alert variant="success" className="mb-4">
                    {applySuccess}
                  </Alert>
                )}

                {existingApplication ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-[#123F3B] font-medium">
                      <CheckCircle2 className="h-4.5 w-4.5 text-[#167C72]" aria-hidden="true" />
                      Applied on {formatDate(existingApplication.appliedAt)}
                    </div>
                    <div className="rounded-lg bg-[#F8FAF9] border border-[#DCE7E3] p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#71817D]">Status</span>
                        <Badge variant={STATUS_BADGE_VARIANT[existingApplication.status]}>
                          {STATUS_LABELS[existingApplication.status]}
                        </Badge>
                      </div>
                      {existingApplication.recruiterNote && (
                        <div className="pt-2 border-t border-[#E6EFEC] text-[#1F302E]">
                          <p className="font-semibold text-[#71817D] mb-0.5">Recruiter Note</p>
                          <p className="leading-relaxed">{existingApplication.recruiterNote}</p>
                        </div>
                      )}
                    </div>
                    <Link to="/student/applications" className="block">
                      <Button variant="secondary" className="w-full" size="sm">
                        View All Applications
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-4">
                    <div className="rounded-lg border border-[#DCE7E3] bg-[#F8FAF9] p-3.5 text-xs">
                      {studentResume ? (
                        <div className="flex items-start gap-2 mb-2.5">
                          <FileText className="h-4 w-4 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#123F3B] truncate">
                              {studentResume.originalName}
                            </p>
                            <p className="text-[#71817D] tabular-nums">
                              Saved · {formatFileSize(studentResume.sizeBytes)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-amber-800 font-medium mb-2">
                          No saved PDF resume. Attach one below to apply.
                        </p>
                      )}

                      <label className="inline-flex items-center gap-1.5 font-semibold text-[#167C72] hover:text-[#123F3B] cursor-pointer">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {studentResume ? 'Replace with a different PDF' : 'Attach PDF Resume'}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        />
                      </label>
                      {resumeFile && (
                        <p className="mt-1.5 text-[#123F3B] font-medium truncate">
                          Selected: {resumeFile.name}
                        </p>
                      )}
                    </div>

                    <Textarea
                      label="Cover note (optional)"
                      rows={3}
                      maxLength={1000}
                      placeholder="Briefly highlight relevant projects or motivation..."
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                    />

                    <Button
                      type="submit"
                      loading={applying}
                      disabled={!eligibility?.isEligible}
                      className="w-full"
                      size="lg"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Apply Now
                    </Button>

                    {!eligibility?.isEligible && (
                      <p className="text-xs text-rose-700 text-center leading-relaxed">
                        {eligibility?.reasons?.[0] || 'Eligibility criteria not met.'}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </Card>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}
