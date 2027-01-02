import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Briefcase,
  Building2,
  CheckCircle2,
  XCircle,
  Sparkles,
  IndianRupee,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import {
  BRANCH_OPTIONS,
  formatDate,
  formatOpportunityType,
  formatWorkMode,
  getDaysRemaining,
} from '../../utils/formatters';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [branch, setBranch] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const fetchJobs = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/jobs', { params });
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch opportunities.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (type) params.type = type;
    if (workMode) params.workMode = workMode;
    if (branch) params.branch = branch;
    if (eligibleOnly) params.eligibleOnly = 'true';
    fetchJobs(params);
  };

  const handleReset = () => {
    setSearch('');
    setType('');
    setWorkMode('');
    setBranch('');
    setEligibleOnly(false);
    fetchJobs({});
  };

  return (
    <DashboardLayout
      title="Campus Opportunities"
      subtitle="Search active internships and full-time openings with real-time eligibility status"
    >
      {/* Clean inline filter bar */}
      <Card className="p-4 mb-5">
        <search>
          <form onSubmit={handleFilterSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="relative md:col-span-5">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71817D]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search opportunities"
                  placeholder="Search role, company, location, or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7E3] bg-white pl-9 pr-3 py-2 text-sm text-[#1F302E] placeholder:text-[#8A9995] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
                />
              </div>

              <select
                aria-label="Filter by type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="md:col-span-2 rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-sm text-[#1F302E] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
              >
                <option value="">All types</option>
                <option value="internship">Internship</option>
                <option value="full-time">Full-Time</option>
              </select>

              <select
                aria-label="Filter by work mode"
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="md:col-span-2 rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-sm text-[#1F302E] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
              >
                <option value="">All modes</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>

              <select
                aria-label="Filter by branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="md:col-span-3 rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-sm text-[#1F302E] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
              >
                <option value="">All branches</option>
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-[13px] text-[#4F615D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={eligibleOnly}
                  onChange={(e) => setEligibleOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C4D6D0] accent-[#167C72]"
                />
                Show only opportunities I am eligible for
              </label>

              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                  Reset
                </Button>
                <Button type="submit" size="sm">
                  Apply filters
                </Button>
              </div>
            </div>
          </form>
        </search>
      </Card>

      {error && (
        <Alert variant="error" className="mb-5">
          {error}
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading opportunities..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No opportunities match your criteria"
          description="Try clearing search keywords or relaxing branch and eligibility filters."
          action={
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#71817D] px-0.5 tabular-nums">
            Showing {jobs.length} open opportunit{jobs.length === 1 ? 'y' : 'ies'}
          </p>

          {/* Clean LinkedIn-inspired structured listing container */}
          <Card className="divide-y divide-[#DCE7E3] overflow-hidden">
            {jobs.map((job) => {
              const daysLeft = getDaysRemaining(job.deadline);
              const eligible = job.eligibilityResult?.isEligible;

              return (
                <article
                  key={job._id}
                  className="p-5 hover:bg-[#F8FAF9] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Link
                        to={`/student/jobs/${job._id}`}
                        className="text-[15.5px] font-semibold text-[#123F3B] hover:text-[#167C72] transition-colors"
                      >
                        {job.title}
                      </Link>
                      {job.hasApplied && <Badge variant="success">Applied</Badge>}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#526561]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1F302E]">
                        <Building2 className="h-3.5 w-3.5 text-[#71817D]" aria-hidden="true" />
                        {job.company?.companyName || 'Campus Recruiter'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#71817D]" aria-hidden="true" />
                        {job.location} ({formatWorkMode(job.workMode)})
                      </span>
                      {job.compensation && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#123F3B]">
                          <IndianRupee className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                          {job.compensation}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-[#71817D] tabular-nums">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Due {formatDate(job.deadline)}
                        {daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && (
                          <span className="font-semibold text-amber-700 ml-1">({daysLeft}d left)</span>
                        )}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <Badge variant={job.type === 'internship' ? 'info' : 'primary'}>
                        {formatOpportunityType(job.type)}
                      </Badge>
                      <span className="text-[11px] text-[#71817D] px-2 py-0.5 rounded-md border border-[#E3ECE8] bg-white tabular-nums">
                        Min CGPA: {job.eligibility?.minCgpa > 0 ? job.eligibility.minCgpa.toFixed(1) : 'Any'}
                      </span>
                      <span className="text-[11px] text-[#71817D] px-2 py-0.5 rounded-md border border-[#E3ECE8] bg-white">
                        {job.eligibility?.allowedBranches?.length > 0
                          ? job.eligibility.allowedBranches.join(', ')
                          : 'All branches'}
                      </span>
                      {job.requiredSkills?.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] text-[#4E5F5B] bg-[#F2F6F4] px-2 py-0.5 rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.requiredSkills?.length > 3 && (
                        <span className="text-[11px] text-[#71817D]">
                          +{job.requiredSkills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-2.5 shrink-0">
                    {job.eligibilityResult && (
                      <Badge variant={eligible ? 'success' : 'danger'}>
                        {eligible ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {eligible ? 'Eligible' : 'Not Eligible'}
                      </Badge>
                    )}
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/student/ai-analyzer?jobId=${job._id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#167C72] hover:bg-[#E8F2EF] transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Match
                      </Link>
                      <Link to={`/student/jobs/${job._id}`}>
                        <Button size="sm" variant={job.hasApplied ? 'secondary' : 'primary'}>
                          {job.hasApplied ? 'View Application' : 'View & Apply'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
