import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  Sparkles,
  Award,
  ArrowRight,
  Clock,
  CheckCircle2,
  UserCircle,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge, StatCard, StatStrip } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import {
  formatDate,
  formatOpportunityType,
  STATUS_BADGE_VARIANT,
  STATUS_LABELS,
} from '../../utils/formatters';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/students/dashboard');
        if (active) setData(res.data.data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load dashboard.'));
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
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}`}
      subtitle="Overview of your academic readiness, open opportunities, and applications"
      actions={
        <Link to="/student/jobs">
          <Button size="sm">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            Browse Jobs
          </Button>
        </Link>
      }
    >
      {loading ? (
        <Spinner label="Loading your dashboard..." />
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : (
        <div className="space-y-6">
          {/* Profile completion bar */}
          {data.completion.percentage < 100 && (
            <div className="rounded-lg border border-[#CFE1DA] bg-[#E8F2EF]/75 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <h2 className="text-[13.5px] font-semibold text-[#123F3B]">
                    Profile completion
                  </h2>
                  <span className="text-xs font-bold text-[#167C72] tabular-nums">
                    {data.completion.percentage}%
                  </span>
                </div>
                <p className="text-xs text-[#526561] mt-1">
                  Missing: {data.completion.missingFields.join(', ')}. Complete your profile and upload a PDF resume to unlock eligibility checks and AI analysis.
                </p>
                <div className="mt-2.5 h-1.5 w-full max-w-md rounded-full bg-white overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#167C72] transition-all duration-500"
                    style={{ width: `${data.completion.percentage}%` }}
                  />
                </div>
              </div>
              <Link to="/student/profile" className="shrink-0">
                <Button size="sm" variant="accent">
                  Update profile
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          )}

          {/* Clean single-strip KPIs */}
          <StatStrip>
            <StatCard
              label="Available Roles"
              value={data.stats.openJobsCount}
              helper="Active open postings"
              icon={Briefcase}
            />
            <StatCard
              label="Submitted"
              value={data.stats.totalApplications}
              helper="Applications sent"
              icon={FileText}
            />
            <StatCard
              label="Shortlisted"
              value={data.stats.shortlisted}
              helper="In review / interview"
              icon={Clock}
            />
            <StatCard
              label="Selected"
              value={data.stats.selected}
              helper="Confirmed offers"
              icon={Award}
            />
          </StatStrip>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent activity / applications */}
            <Card className="lg:col-span-8 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE7E3]">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#123F3B]">Recent Applications</h2>
                  <p className="text-xs text-[#71817D] mt-0.5">Latest status updates from recruiters</p>
                </div>
                <Link
                  to="/student/applications"
                  className="text-xs font-semibold text-[#167C72] hover:text-[#123F3B] transition-colors"
                >
                  View all
                </Link>
              </div>

              {data.recentApplications?.length > 0 ? (
                <div className="divide-y divide-[#E9F0ED]">
                  {data.recentApplications.map((app) => (
                    <div
                      key={app._id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#F8FAF9] transition-colors"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/student/jobs/${app.job?._id}`}
                          className="text-sm font-semibold text-[#123F3B] hover:text-[#167C72] transition-colors"
                        >
                          {app.job?.title || 'Opportunity Removed'}
                        </Link>
                        <p className="text-xs text-[#71817D] mt-0.5">
                          {app.job?.company?.companyName || 'Company'} · {formatOpportunityType(app.job?.type)} · Applied {formatDate(app.appliedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {typeof app.aiAnalysis?.matchScore === 'number' && (
                          <span className="text-xs font-semibold text-[#167C72] bg-[#E8F2EF] border border-[#CFE1DA] rounded-md px-2 py-0.5 tabular-nums">
                            {app.aiAnalysis.matchScore}/100
                          </span>
                        )}
                        <Badge variant={STATUS_BADGE_VARIANT[app.status] || 'neutral'}>
                          {STATUS_LABELS[app.status] || app.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5">
                  <EmptyState
                    icon={FileText}
                    title="No applications submitted yet"
                    description="Explore open internships and placement drives to submit your first application."
                    action={
                      <Link to="/student/jobs">
                        <Button size="sm">Browse Opportunities</Button>
                      </Link>
                    }
                  />
                </div>
              )}
            </Card>

            {/* Right column: Academic profile + Analyzer quick link */}
            <div className="lg:col-span-4 space-y-5">
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE7E3]">
                  <h2 className="text-[15px] font-semibold text-[#123F3B]">Academic Profile</h2>
                  <Link
                    to="/student/profile"
                    className="text-xs font-semibold text-[#167C72] hover:text-[#123F3B]"
                  >
                    Edit
                  </Link>
                </div>

                {data.profile ? (
                  <div className="px-5 py-3 divide-y divide-[#EEF3F1] text-[13px]">
                    <div className="flex justify-between py-2.5">
                      <span className="text-[#71817D]">Branch</span>
                      <span className="font-semibold text-[#1F302E]">{data.profile.branch}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-[#71817D]">CGPA</span>
                      <span className="font-semibold text-[#123F3B] tabular-nums">
                        {Number(data.profile.cgpa).toFixed(2)} / 10
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-[#71817D]">Graduation</span>
                      <span className="font-semibold text-[#1F302E] tabular-nums">
                        {data.profile.graduationYear}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-[#71817D]">Active Backlogs</span>
                      <span className="font-semibold text-[#1F302E] tabular-nums">
                        {data.profile.activeBacklogs ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2.5">
                      <span className="text-[#71817D]">Resume PDF</span>
                      {data.profile.resume ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Uploaded
                        </Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </div>
                    {data.profile.skills?.length > 0 && (
                      <div className="py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71817D] mb-2">
                          Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {data.profile.skills.slice(0, 8).map((skill) => (
                            <Badge key={skill} variant="primary">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <UserCircle className="h-8 w-8 mx-auto text-[#71817D] mb-2" aria-hidden="true" />
                    <p className="text-sm text-[#71817D] mb-3">
                      Add your branch, CGPA, and skills to enable eligibility checks.
                    </p>
                    <Link to="/student/profile">
                      <Button size="sm">Set up profile</Button>
                    </Link>
                  </div>
                )}
              </Card>

              <div className="rounded-lg border border-[#DCE7E3] bg-[#F3F8F6] p-5">
                <div className="flex items-center gap-2 text-[#167C72] mb-1.5">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <h3 className="text-[13.5px] font-semibold text-[#123F3B]">Resume Match Analyzer</h3>
                </div>
                <p className="text-xs text-[#526561] leading-relaxed mb-4">
                  Evaluate your PDF resume against any open job description using Google Gemini to inspect matched and missing skills.
                </p>
                <Link to="/student/ai-analyzer">
                  <Button variant="secondary" size="sm" className="w-full">
                    Open Resume Analyzer
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
