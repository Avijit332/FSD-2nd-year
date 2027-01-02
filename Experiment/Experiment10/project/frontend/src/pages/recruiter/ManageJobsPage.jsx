import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Pencil, Trash2, Users, FolderKanban } from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Alert, Spinner, EmptyState } from '../../components/ui/Feedback';
import { formatDate, formatOpportunityType, formatWorkMode } from '../../utils/formatters';

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/jobs/mine');
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your postings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    setError('');
    setActionMessage('');
    try {
      await api.patch(`/jobs/${job._id}/status`, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j)));
      setActionMessage(`"${job.title}" marked as ${nextStatus}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update job status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    setError('');
    setActionMessage('');
    try {
      await api.delete(`/jobs/${jobToDelete._id}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobToDelete._id));
      setActionMessage(`Deleted "${jobToDelete.title}" and its associated applications.`);
      setJobToDelete(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete posting.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Manage Jobs & Internships"
      subtitle="Create, edit, toggle status, and inspect applicants for your campus postings"
      actions={
        <Link to="/recruiter/jobs/new">
          <Button variant="primary" size="sm">
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            New Posting
          </Button>
        </Link>
      }
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      {actionMessage && (
        <Alert variant="success" className="mb-4">
          {actionMessage}
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading postings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No postings created yet"
          description="Publish your first internship or full-time opening to start receiving student applications."
          action={
            <Link to="/recruiter/jobs/new">
              <Button>Post an Opportunity</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Manage job postings">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE7E3] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#526561]">
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">Type / Mode</th>
                  <th className="px-5 py-3.5">Eligibility</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Applicants</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9F0ED]">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#123F3B]">{job.title}</p>
                      <p className="text-xs text-[#71817D] mt-0.5">
                        {job.location} {job.compensation ? `· ${job.compensation}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={job.type === 'internship' ? 'info' : 'primary'}>
                          {formatOpportunityType(job.type)}
                        </Badge>
                        <Badge variant="neutral">{formatWorkMode(job.workMode)}</Badge>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#526561] tabular-nums">
                      <p>CGPA ≥ {job.eligibility?.minCgpa > 0 ? job.eligibility.minCgpa.toFixed(1) : 'Any'}</p>
                      <p className="text-[#71817D] truncate max-w-[160px]">
                        {job.eligibility?.allowedBranches?.length > 0
                          ? job.eligibility.allowedBranches.join(', ')
                          : 'All branches'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#526561] whitespace-nowrap tabular-nums">
                      {formatDate(job.deadline)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(job)}
                        title="Click to toggle Open / Closed"
                        className="cursor-pointer"
                      >
                        <Badge variant={job.status === 'open' ? 'success' : 'neutral'}>
                          {job.status === 'open' ? 'Open' : 'Closed'}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <Link to={`/recruiter/jobs/${job._id}/applicants`}>
                        <Button variant="secondary" size="sm">
                          <Users className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                          <span className="tabular-nums">{job.applicantCount}</span>
                        </Button>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/recruiter/jobs/${job._id}/edit`}>
                          <Button variant="ghost" size="sm" aria-label={`Edit ${job.title}`}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setJobToDelete(job)}
                          aria-label={`Delete ${job.title}`}
                          className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={Boolean(jobToDelete)}
        onClose={() => setJobToDelete(null)}
        title="Delete Opportunity?"
        subtitle="This action permanently removes the posting and its applications"
      >
        <p className="text-sm text-[#4F615D] leading-relaxed">
          Are you sure you want to delete{' '}
          <strong className="text-[#123F3B]">{jobToDelete?.title}</strong>? All{' '}
          <strong className="tabular-nums">{jobToDelete?.applicantCount || 0}</strong> associated application records will also be removed.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="secondary" autoFocus onClick={() => setJobToDelete(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleConfirmDelete}>
            Delete Posting
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
