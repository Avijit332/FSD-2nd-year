import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Sparkles, ExternalLink } from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import Modal from '../../components/ui/Modal';
import AnalysisReport from '../../components/shared/AnalysisReport';
import {
  formatDate,
  formatOpportunityType,
  STATUS_BADGE_VARIANT,
  STATUS_LABELS,
} from '../../utils/formatters';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/applications/mine');
        if (active) setApplications(res.data.data.applications || []);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load your applications.'));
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
      title="My Applications"
      subtitle="Track every submitted application, match scores, and recruiter feedback"
    >
      {loading ? (
        <Spinner label="Loading your applications..." />
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications submitted yet"
          description="Browse open internships and placement drives to submit your first application."
          action={
            <Link to="/student/jobs">
              <Button>Browse Opportunities</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Submitted applications">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE7E3] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#526561]">
                  <th className="px-5 py-3.5">Opportunity</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Applied</th>
                  <th className="px-5 py-3.5">Match Score</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Recruiter Note</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9F0ED]">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#123F3B]">
                        {app.job?.title || 'Opportunity Removed'}
                      </p>
                      <p className="text-xs text-[#71817D] mt-0.5">
                        {app.job?.company?.companyName || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="neutral">{formatOpportunityType(app.job?.type)}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#526561] whitespace-nowrap tabular-nums">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      {app.aiAnalysis ? (
                        <button
                          type="button"
                          onClick={() => setSelectedAnalysis(app.aiAnalysis)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-2.5 py-0.5 text-xs font-semibold text-[#123F3B] hover:bg-[#DCECE6] transition-colors cursor-pointer tabular-nums"
                        >
                          <Sparkles className="h-3 w-3 text-[#167C72]" aria-hidden="true" />
                          {app.aiAnalysis.matchScore}/100
                        </button>
                      ) : (
                        <span className="text-xs text-[#8A9995]">Not analyzed</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={STATUS_BADGE_VARIANT[app.status] || 'neutral'}>
                        {STATUS_LABELS[app.status] || app.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#526561] max-w-[230px]">
                      {app.recruiterNote ? (
                        <span className="line-clamp-2">{app.recruiterNote}</span>
                      ) : (
                        <span className="text-[#8A9995]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {app.job?._id && (
                        <Link
                          to={`/student/jobs/${app.job._id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#167C72] hover:text-[#123F3B]"
                        >
                          Details
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={Boolean(selectedAnalysis)}
        onClose={() => setSelectedAnalysis(null)}
        title="Resume Match Report"
        subtitle="Google Gemini skill-and-experience evaluation"
        maxWidth="max-w-2xl"
      >
        {selectedAnalysis && <AnalysisReport analysis={selectedAnalysis} />}
      </Modal>
    </DashboardLayout>
  );
}
