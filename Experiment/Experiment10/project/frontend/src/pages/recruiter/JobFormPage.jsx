import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Display';
import Input from '../../components/ui/Input';
import { Select, Textarea } from '../../components/ui/FormControls';
import Button from '../../components/ui/Button';
import { Alert, Spinner } from '../../components/ui/Feedback';
import SkillEditor from '../../components/shared/SkillEditor';
import { BRANCH_OPTIONS, formatDateInputValue } from '../../utils/formatters';

function getDefaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return formatDateInputValue(d);
}

export default function JobFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    type: 'internship',
    workMode: 'hybrid',
    location: '',
    compensation: '',
    openings: 1,
    deadline: getDefaultDeadline(),
    description: '',
    requiredSkills: [],
    minCgpa: 0,
    allowedBranches: [],
    graduationYearsText: '',
    maxBacklogs: 0,
    status: 'open',
  });

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    async function loadJob() {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (!active) return;
        const job = res.data.data.job;
        setForm({
          title: job.title || '',
          type: job.type || 'internship',
          workMode: job.workMode || 'hybrid',
          location: job.location || '',
          compensation: job.compensation || '',
          openings: job.openings ?? 1,
          deadline: formatDateInputValue(job.deadline),
          description: job.description || '',
          requiredSkills: job.requiredSkills || [],
          minCgpa: job.eligibility?.minCgpa ?? 0,
          allowedBranches: job.eligibility?.allowedBranches || [],
          graduationYearsText: (job.eligibility?.graduationYears || []).join(', '),
          maxBacklogs: job.eligibility?.maxBacklogs ?? 0,
          status: job.status || 'open',
        });
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load job details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadJob();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const toggleBranch = (branch) => {
    setForm((prev) => {
      const exists = prev.allowedBranches.includes(branch);
      return {
        ...prev,
        allowedBranches: exists
          ? prev.allowedBranches.filter((b) => b !== branch)
          : [...prev.allowedBranches, branch],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const graduationYears = form.graduationYearsText
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 2020 && n <= 2035);

    const payload = {
      title: form.title.trim(),
      type: form.type,
      workMode: form.workMode,
      location: form.location.trim(),
      compensation: form.compensation.trim(),
      openings: Number(form.openings),
      deadline: form.deadline,
      description: form.description.trim(),
      requiredSkills: form.requiredSkills,
      status: form.status,
      eligibility: {
        minCgpa: Number(form.minCgpa) || 0,
        allowedBranches: form.allowedBranches,
        graduationYears,
        maxBacklogs: Number(form.maxBacklogs) || 0,
      },
    };

    try {
      if (isEditing) {
        await api.put(`/jobs/${id}`, payload);
      } else {
        await api.post('/jobs', payload);
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save opportunity.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={isEditing ? 'Edit Opportunity' : 'Post New Opportunity'}
      subtitle="Define role responsibilities, required skills, and student eligibility criteria"
      actions={
        <Link to="/recruiter/jobs">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Jobs
          </Button>
        </Link>
      }
    >
      {loading ? (
        <Spinner label="Loading posting..." />
      ) : (
        <Card className="max-w-4xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#DCE7E3] bg-[#F8FAF9]">
            <h2 className="text-[15px] font-semibold text-[#123F3B]">
              {isEditing ? 'Update Posting Details' : 'Opportunity Specification'}
            </h2>
            <p className="text-xs text-[#71817D] mt-0.5">
              Gemini AI compares student resumes directly against the job description and required skills below.
            </p>
          </div>

          <div className="p-6">
            {error && (
              <Alert variant="error" className="mb-5">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-7">
              {/* Section 1 */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#167C72]">
                  1. Position Details
                </h3>

                <Input
                  label="Job / Internship Title"
                  value={form.title}
                  onChange={handleChange('title')}
                  placeholder="e.g., Full-Stack Developer Intern"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Select label="Type" value={form.type} onChange={handleChange('type')} required>
                    <option value="internship">Internship</option>
                    <option value="full-time">Full-Time</option>
                  </Select>

                  <Select label="Work Mode" value={form.workMode} onChange={handleChange('workMode')} required>
                    <option value="onsite">Onsite</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </Select>

                  <Input
                    label="Location"
                    value={form.location}
                    onChange={handleChange('location')}
                    placeholder="e.g., Bengaluru"
                    required
                  />

                  <Input
                    label="Openings"
                    type="number"
                    min={1}
                    value={form.openings}
                    onChange={handleChange('openings')}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="CTC / Stipend"
                    value={form.compensation}
                    onChange={handleChange('compensation')}
                    placeholder="e.g., ₹25,000/month or 8 LPA"
                  />

                  <Input
                    label="Application Deadline"
                    type="date"
                    value={form.deadline}
                    onChange={handleChange('deadline')}
                    required
                  />

                  {isEditing && (
                    <Select label="Posting Status" value={form.status} onChange={handleChange('status')}>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </Select>
                  )}
                </div>

                <Textarea
                  label="Job Description & Responsibilities"
                  rows={6}
                  minLength={20}
                  value={form.description}
                  onChange={handleChange('description')}
                  placeholder="Outline responsibilities, preferred background, and technical stack (minimum 20 characters)..."
                  required
                />

                <SkillEditor
                  label="Required Skills"
                  value={form.requiredSkills}
                  onChange={(skills) => setForm((prev) => ({ ...prev, requiredSkills: skills }))}
                  placeholder="e.g., React, Node.js, MongoDB, SQL"
                />
              </div>

              {/* Section 2 */}
              <div className="space-y-4 pt-6 border-t border-[#E6EFEC]">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#167C72]">
                    2. Eligibility Criteria
                  </h3>
                  <p className="text-xs text-[#71817D] mt-1">
                    Enforced automatically when students submit applications.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Minimum CGPA"
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={form.minCgpa}
                    onChange={handleChange('minCgpa')}
                    helperText="Enter 0 for no minimum."
                  />

                  <Input
                    label="Max Active Backlogs"
                    type="number"
                    min={0}
                    value={form.maxBacklogs}
                    onChange={handleChange('maxBacklogs')}
                  />

                  <Input
                    label="Graduation Years"
                    value={form.graduationYearsText}
                    onChange={handleChange('graduationYearsText')}
                    placeholder="e.g., 2026, 2027"
                    helperText="Leave blank for all years."
                  />
                </div>

                <fieldset>
                  <legend className="text-[13px] font-medium text-[#1F302E] mb-2">
                    Eligible Branches{' '}
                    <span className="text-xs font-normal text-[#71817D]">
                      (leave unchecked to allow all branches)
                    </span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {BRANCH_OPTIONS.map((branch) => {
                      const checked = form.allowedBranches.includes(branch);
                      return (
                        <label
                          key={branch}
                          className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#167C72] bg-[#E8F2EF] text-[#123F3B]'
                              : 'border-[#DCE7E3] bg-white text-[#526561] hover:border-[#B7CEC6]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBranch(branch)}
                            className="h-3.5 w-3.5 accent-[#167C72]"
                          />
                          {branch}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E6EFEC]">
                <Link to="/recruiter/jobs">
                  <Button variant="secondary" type="button">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" variant="primary" size="lg" loading={saving}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {isEditing ? 'Save Changes' : 'Publish Posting'}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
