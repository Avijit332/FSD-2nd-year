import { useEffect, useState, useRef } from 'react';
import { Upload, FileText, Download, Save, CheckCircle2 } from 'lucide-react';
import api, { downloadProtectedPdf, getApiErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Badge } from '../../components/ui/Display';
import Input from '../../components/ui/Input';
import { Select, Textarea } from '../../components/ui/FormControls';
import Button from '../../components/ui/Button';
import { Alert, Spinner } from '../../components/ui/Feedback';
import SkillEditor from '../../components/shared/SkillEditor';
import { BRANCH_OPTIONS, formatDate, formatFileSize } from '../../utils/formatters';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resumeError, setResumeError] = useState('');
  const [resumeSuccess, setResumeSuccess] = useState('');
  const [completion, setCompletion] = useState({ percentage: 0, missingFields: [] });
  const [resume, setResume] = useState(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    rollNumber: '',
    branch: 'CSE',
    graduationYear: new Date().getFullYear(),
    cgpa: '',
    activeBacklogs: 0,
    phone: '',
    bio: '',
    skills: [],
    linkedin: '',
    github: '',
    portfolio: '',
  });

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await api.get('/students/profile');
        if (!active) return;
        const { profile, completion: comp } = res.data.data;
        setCompletion(comp);
        if (profile) {
          setForm({
            name: user?.name || '',
            rollNumber: profile.rollNumber || '',
            branch: profile.branch || 'CSE',
            graduationYear: profile.graduationYear || new Date().getFullYear(),
            cgpa: profile.cgpa ?? '',
            activeBacklogs: profile.activeBacklogs ?? 0,
            phone: profile.phone || '',
            bio: profile.bio || '',
            skills: profile.skills || [],
            linkedin: profile.links?.linkedin || '',
            github: profile.links?.github || '',
            portfolio: profile.links?.portfolio || '',
          });
          setResume(profile.resume || null);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [user?.name]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        name: form.name,
        rollNumber: form.rollNumber,
        branch: form.branch,
        graduationYear: Number(form.graduationYear),
        cgpa: Number(form.cgpa),
        activeBacklogs: Number(form.activeBacklogs),
        phone: form.phone,
        bio: form.bio,
        skills: form.skills,
        links: {
          linkedin: form.linkedin,
          github: form.github,
          portfolio: form.portfolio,
        },
      };

      const res = await api.put('/students/profile', payload);
      setCompletion(res.data.data.completion);
      setSuccess('Academic profile saved successfully.');
      await refreshUser();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeError('');
    setResumeSuccess('');

    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
      setResumeError('Only PDF files (.pdf) are allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeError('File size exceeds 5 MB limit.');
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    try {
      const res = await api.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(res.data.data.resume);
      setCompletion(res.data.data.completion);
      setResumeSuccess('Resume uploaded and text extracted successfully.');
    } catch (err) {
      setResumeError(getApiErrorMessage(err, 'Resume upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownloadResume = async () => {
    try {
      await downloadProtectedPdf('/students/resume/download', resume?.originalName || 'resume.pdf');
    } catch (err) {
      setResumeError(getApiErrorMessage(err, 'Could not download resume.'));
    }
  };

  return (
    <DashboardLayout
      title="Profile & Resume"
      subtitle="Manage your academic details, skills, and verified PDF resume"
    >
      {loading ? (
        <Spinner label="Loading your profile..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Profile form */}
          <Card className="lg:col-span-8 overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#DCE7E3] bg-[#F8FAF9]">
              <div>
                <h2 className="text-[15px] font-semibold text-[#123F3B]">Academic &amp; Contact Information</h2>
                <p className="text-xs text-[#71817D] mt-0.5">
                  Used for eligibility verification across campus drives.
                </p>
              </div>
              <Badge variant={completion.percentage === 100 ? 'success' : 'primary'}>
                <span className="tabular-nums">{completion.percentage}%</span> Complete
              </Badge>
            </div>

            <div className="p-6">
              {error && (
                <Alert variant="error" className="mb-5">
                  {error}
                </Alert>
              )}
              {success && (
                <Alert variant="success" className="mb-5">
                  {success}
                </Alert>
              )}

              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Full name" value={form.name} onChange={handleChange('name')} required />
                  <Input
                    label="Roll / Registration number"
                    value={form.rollNumber}
                    onChange={handleChange('rollNumber')}
                    placeholder="e.g., CSE2026042"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Select label="Branch" value={form.branch} onChange={handleChange('branch')} required>
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </Select>

                  <Input
                    label="Graduation year"
                    type="number"
                    min={2020}
                    max={2035}
                    value={form.graduationYear}
                    onChange={handleChange('graduationYear')}
                    required
                  />

                  <Input
                    label="CGPA (out of 10)"
                    type="number"
                    step="0.01"
                    min={0}
                    max={10}
                    placeholder="e.g., 8.4"
                    value={form.cgpa}
                    onChange={handleChange('cgpa')}
                    required
                  />

                  <Input
                    label="Active backlogs"
                    type="number"
                    min={0}
                    max={20}
                    value={form.activeBacklogs}
                    onChange={handleChange('activeBacklogs')}
                  />
                </div>

                <Input
                  label="Phone number"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g., +91 9876543210"
                  value={form.phone}
                  onChange={handleChange('phone')}
                />

                <Textarea
                  label="Career summary"
                  rows={3}
                  maxLength={600}
                  placeholder="Summarize your technical focus, notable academic projects, and preferred roles..."
                  value={form.bio}
                  onChange={handleChange('bio')}
                />

                <SkillEditor
                  label="Technical & Core Skills"
                  value={form.skills}
                  onChange={(skills) => setForm((prev) => ({ ...prev, skills }))}
                />

                <div className="pt-4 border-t border-[#E6EFEC]">
                  <h3 className="text-[13px] font-semibold text-[#123F3B] mb-3">
                    External Links <span className="text-[#71817D] font-normal">(optional)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="LinkedIn"
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={form.linkedin}
                      onChange={handleChange('linkedin')}
                    />
                    <Input
                      label="GitHub"
                      type="url"
                      placeholder="https://github.com/..."
                      value={form.github}
                      onChange={handleChange('github')}
                    />
                    <Input
                      label="Portfolio"
                      type="url"
                      placeholder="https://..."
                      value={form.portfolio}
                      onChange={handleChange('portfolio')}
                    />
                  </div>
                </div>

                <div className="pt-3 flex justify-end border-t border-[#E6EFEC]">
                  <Button type="submit" loading={saving} size="lg">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save Profile
                  </Button>
                </div>
              </form>
            </div>
          </Card>

          {/* Resume column */}
          <div className="lg:col-span-4 space-y-5">
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DCE7E3] bg-[#F8FAF9]">
                <h2 className="text-[15px] font-semibold text-[#123F3B]">Resume Document</h2>
                <p className="text-xs text-[#71817D] mt-0.5">PDF format only · Maximum 5 MB</p>
              </div>

              <div className="p-5 space-y-4">
                {resumeError && <Alert variant="error">{resumeError}</Alert>}
                {resumeSuccess && <Alert variant="success">{resumeSuccess}</Alert>}

                <div className="rounded-lg border border-dashed border-[#B7CEC6] bg-[#F8FAF9] p-5 text-center">
                  <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F2EF] text-[#167C72]">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-[13px] font-semibold text-[#123F3B]">
                    {resume ? 'Replace uploaded resume' : 'Upload PDF resume'}
                  </p>
                  <p className="text-xs text-[#71817D] mt-0.5">
                    Text is extracted automatically using pdf-parse
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleResumeUpload}
                    className="sr-only"
                    aria-label="Choose PDF resume file"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4"
                  >
                    Select PDF File
                  </Button>
                </div>

                {resume && (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-[#CFE1DA] bg-[#E8F2EF]/65 p-3.5">
                      <div className="flex items-start gap-2.5">
                        <FileText className="h-5 w-5 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-[#123F3B]">
                            {resume.originalName}
                          </p>
                          <p className="text-xs text-[#526561] mt-0.5 tabular-nums">
                            {formatFileSize(resume.sizeBytes)} · {formatDate(resume.uploadedAt)}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#167C72] mt-1 tabular-nums">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {resume.characterCount} characters parsed
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full mt-3"
                        onClick={handleDownloadResume}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download PDF
                      </Button>
                    </div>

                    {resume.extractedTextPreview && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71817D] mb-1.5">
                          Extracted Text Preview
                        </p>
                        <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE7E3] bg-[#F8FAF9] p-3 text-[11px] leading-relaxed text-[#485A56] font-mono">
                          {resume.extractedTextPreview}
                          {resume.characterCount > 1200 ? '\n…' : ''}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
