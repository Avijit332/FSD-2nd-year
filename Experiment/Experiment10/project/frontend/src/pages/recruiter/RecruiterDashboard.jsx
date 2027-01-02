import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  PlusCircle,
  Clock,
  Award,
  Building2,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge, StatCard, StatStrip } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import { formatDate, formatOpportunityType } from '../../utils/formatters';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/recruiters/dashboard');
        if (active) setData(res.data.data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load recruiter dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name?.split(' ')[0] || 'Recruiter'}`}
      subtitle="Recruitment overview, active postings, and candidate pipeline"
      actions={
        <Link to="/recruiter/jobs/new">
          <Button variant="primary" size="sm">
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Post Opportunity
          </Button>
        </Link>
      }
    >
      {loading ? (
        <Spinner label="Loading recruitment dashboard..." />
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : (
        <div className="space-y-6">
          {!data.company && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Building2 className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-[13.5px] font-semibold text-amber-950">
                    Company profile required before posting
                  </h2>
                  <p className="text-xs text-amber-900/80 mt-0.5">
                    Add your organization name and details to publish job and internship openings.
                  </p>
                </div>
              </div>
              <Link to="/recruiter/company" className="shrink-0">
                <Button size="sm" variant="accent">
                  Complete Profile
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          )}

          {/* Clean single-strip KPIs */}
          <StatStrip>
            <StatCard
              label="Active Postings"
              value={data.stats.openJobs}
              helper={`${data.stats.totalJobs} total created`}
              icon={Briefcase}
            />
            <StatCard
              label="Total Applicants"
              value={data.stats.totalApplicants}
              helper="Across all roles"
              icon={Users}
            />
            <StatCard
              label="Shortlisted"
              value={data.stats.shortlisted}
              helper="Under evaluation"
              icon={Clock}
            />
            <StatCard
              label="Selected"
              value={data.stats.selected}
              helper="Final selections"
              icon={Award}
            />
          </StatStrip>

          {/* Postings table preview */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE7E3]">
              <div>
                <h2 className="text-[15px] font-semibold text-[#123F3B]">Recent Job Postings</h2>
                <p className="text-xs text-[#71817D] mt-0.5">
                  Open any posting to review candidates, resumes, and match reports.
                </p>
              </div>
              <Link
                to="/recruiter/jobs"
                className="text-xs font-semibold text-[#167C72] hover:text-[#123F3B]"
              >
                Manage all
              </Link>
            </div>

            {data.recentJobs?.length > 0 ? (
              <div className="table-wrapper" tabIndex={0} role="region" aria-label="Recent job postings">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE7E3] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#526561]">
                      <th className="px-5 py-3">Position</th>
                      <th className="px-5 py-3">Type</th>
                      <th className="px-5 py-3">Deadline</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Applicants</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9F0ED]">
                    {data.recentJobs.map((job) => (
                      <tr key={job._id} className="hover:bg-[#F8FAF9] transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#123F3B]">{job.title}</p>
                          <p className="text-xs text-[#71817D]">{job.location}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={job.type === 'internship' ? 'info' : 'primary'}>
                            {formatOpportunityType(job.type)}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#526561] whitespace-nowrap tabular-nums">
                          {formatDate(job.deadline)}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={job.status === 'open' ? 'success' : 'neutral'}>
                            {job.status === 'open' ? 'Open' : 'Closed'}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link to={`/recruiter/jobs/${job._id}/applicants`}>
                            <Button size="sm" variant="secondary">
                              <Users className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                              <span className="tabular-nums">{job.applicantCount}</span> Review
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6">
                <EmptyState
                  icon={FolderKanban}
                  title="No job postings yet"
                  description="Publish your first campus internship or full-time opening to begin receiving applications."
                  action={
                    <Link to="/recruiter/jobs/new">
                      <Button size="sm">
                        <PlusCircle className="h-4 w-4" aria-hidden="true" />
                        Post First Opportunity
                      </Button>
                    </Link>
                  }
                />
              </div>
            )}
          </Card>

          <Alert variant="info" title="Responsible AI review policy">
            AI match scores are advisory tools to highlight relevant skills and potential gaps. Candidates are never automatically rejected based on AI scores — final hiring decisions remain entirely manual.
          </Alert>
        </div>
      )}
    </DashboardLayout>
  );
}
