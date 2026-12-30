import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sparkles, History, AlertCircle } from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import { Select } from '../../components/ui/FormControls';
import Button from '../../components/ui/Button';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import AnalysisReport from '../../components/shared/AnalysisReport';
import { formatDate, formatOpportunityType, getScoreColor } from '../../utils/formatters';

export default function ResumeAnalyzerPage() {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [jobs, setJobs] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [hasResume, setHasResume] = useState(true);

  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [currentReport, setCurrentReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [jobsRes, analysesRes, statusRes, profileRes] = await Promise.all([
          api.get('/jobs'),
          api.get('/ai/analyses'),
          api.get('/ai/status'),
          api.get('/students/profile'),
        ]);
        if (!active) return;
        const jobList = jobsRes.data.data.jobs || [];
        setJobs(jobList);
        setAnalyses(analysesRes.data.data.analyses || []);
        setAiStatus(statusRes.data.data);
        setHasResume(Boolean(profileRes.data.data.profile?.resume));
        if (!initialJobId && jobList.length > 0) {
          setSelectedJobId(jobList[0]._id);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load Resume Analyzer.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [initialJobId]);

  const handleRunAnalysis = async (e) => {
    e.preventDefault();
    if (!selectedJobId) {
      setError('Please select a target opportunity first.');
      return;
    }

    setError('');
    setAnalyzing(true);
    try {
      const res = await api.post('/ai/analyze-resume', { jobId: selectedJobId });
      const created = res.data.data.analysis;
      setCurrentReport(created);
      setAnalyses((prev) => [created, ...prev]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gemini AI analysis failed.'));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <DashboardLayout
      title="Resume Analyzer"
      subtitle="Evaluate your PDF resume against any campus job description via Google Gemini"
    >
      {loading ? (
        <Spinner label="Loading analyzer..." />
      ) : (
        <div className="space-y-6">
          {aiStatus && !aiStatus.configured && (
            <Alert variant="warning" title="Gemini API key required for live analysis">
              Add a valid <code>GEMINI_API_KEY</code> in <code>backend/.env</code> and restart the backend server. CogniPlace never fabricates or mocks AI scores.
            </Alert>
          )}

          {!hasResume && (
            <Alert variant="info" title="Upload a PDF resume first">
              Please upload a text-based PDF resume on your{' '}
              <Link to="/student/profile" className="font-semibold text-[#123F3B] underline">
                Profile &amp; Resume
              </Link>{' '}
              page before running analysis.
            </Alert>
          )}

          <Card className="p-6">
            <form onSubmit={handleRunAnalysis} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#123F3B]">
                    Run Role-Specific Match Analysis
                  </h2>
                  <p className="text-xs text-[#71817D] mt-0.5">
                    Returns a match score out of 100, matched skills, missing skills, strengths, and recommendations.
                  </p>
                </div>
                {aiStatus && (
                  <Badge variant={aiStatus.configured ? 'success' : 'warning'}>
                    {aiStatus.configured ? `Ready · ${aiStatus.model}` : 'API Key Not Set'}
                  </Badge>
                )}
              </div>

              {error && (
                <Alert variant="error">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {error}
                  </span>
                </Alert>
              )}

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <div className="flex-1">
                  <Select
                    label="Target Opportunity"
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    required
                  >
                    <option value="">Select an opportunity...</option>
                    {jobs.map((job) => (
                      <option key={job._id} value={job._id}>
                        {job.title} — {job.company?.companyName} ({formatOpportunityType(job.type)})
                      </option>
                    ))}
                  </Select>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={analyzing}
                  disabled={!hasResume || !selectedJobId}
                  className="shrink-0"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Analyze Resume
                </Button>
              </div>
            </form>
          </Card>

          {currentReport && (
            <div className="animate-fade-up space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#71817D]">
                Analysis Report — {currentReport.job?.title || 'Selected Opportunity'}
              </p>
              <AnalysisReport analysis={currentReport} />
            </div>
          )}

          {/* Analysis History list */}
          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#123F3B] mb-3">
              <History className="h-4 w-4 text-[#71817D]" aria-hidden="true" />
              Saved Reports ({analyses.length})
            </h3>

            {analyses.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No analysis reports yet"
                description="Completed Gemini AI evaluations will appear here for future reference."
              />
            ) : (
              <Card className="divide-y divide-[#E9F0ED] overflow-hidden">
                {analyses.map((item) => {
                  const tone = getScoreColor(item.matchScore);
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setCurrentReport(item)}
                      className="w-full text-left px-5 py-4 hover:bg-[#F8FAF9] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#123F3B] truncate">
                          {item.job?.title || 'Deleted Opportunity'}
                        </p>
                        <p className="text-xs text-[#71817D] mt-0.5">
                          {item.job?.company?.companyName || '—'} · {formatDate(item.createdAt)} · {item.resumeFileName}
                        </p>
                        <p className="text-xs text-[#526561] line-clamp-1 mt-1">{item.summary}</p>
                      </div>
                      <Badge variant={tone.badge} className="shrink-0 tabular-nums">
                        {item.matchScore} / 100
                      </Badge>
                    </button>
                  );
                })}
              </Card>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
