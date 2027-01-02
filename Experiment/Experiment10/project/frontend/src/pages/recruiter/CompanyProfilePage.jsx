import { useEffect, useState } from 'react';
import { Building2, Save } from 'lucide-react';
import api, { getApiErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Display';
import Input from '../../components/ui/Input';
import { Textarea } from '../../components/ui/FormControls';
import Button from '../../components/ui/Button';
import { Alert, Spinner } from '../../components/ui/Feedback';

export default function CompanyProfilePage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    companyName: '',
    industry: '',
    location: '',
    website: '',
    hrContactEmail: user?.email || '',
    description: '',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/recruiters/company');
        if (!active) return;
        const company = res.data.data.company;
        if (company) {
          setForm({
            companyName: company.companyName || '',
            industry: company.industry || '',
            location: company.location || '',
            website: company.website || '',
            hrContactEmail: company.hrContactEmail || user?.email || '',
            description: company.description || '',
          });
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load company profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.email]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.put('/recruiters/company', form);
      setSuccess('Company profile saved. You can now publish job and internship postings.');
      await refreshUser();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save company profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Company Profile"
      subtitle="Organization information displayed alongside your campus postings"
    >
      {loading ? (
        <Spinner label="Loading company profile..." />
      ) : (
        <Card className="max-w-3xl overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-[#DCE7E3] bg-[#F8FAF9]">
            <div className="rounded-lg bg-[#E8F2EF] p-2 text-[#167C72]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[#123F3B]">Organization Details</h2>
              <p className="text-xs text-[#71817D]">
                Visible to students browsing your jobs and internships.
              </p>
            </div>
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Company / Organization Name"
                value={form.companyName}
                onChange={handleChange('companyName')}
                placeholder="e.g., NovaTech Solutions"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Industry"
                  value={form.industry}
                  onChange={handleChange('industry')}
                  placeholder="e.g., Software & Cloud"
                />
                <Input
                  label="Headquarters / Primary Location"
                  value={form.location}
                  onChange={handleChange('location')}
                  placeholder="e.g., Bengaluru, India"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Website URL"
                  type="url"
                  value={form.website}
                  onChange={handleChange('website')}
                  placeholder="https://company.com"
                />
                <Input
                  label="HR / TPO Contact Email"
                  type="email"
                  value={form.hrContactEmail}
                  onChange={handleChange('hrContactEmail')}
                  placeholder="hr@company.com"
                />
              </div>

              <Textarea
                label="About the company"
                rows={4}
                maxLength={1500}
                value={form.description}
                onChange={handleChange('description')}
                placeholder="Describe your company mission, engineering teams, and campus hiring program..."
              />

              <div className="pt-3 flex justify-end border-t border-[#E6EFEC]">
                <Button type="submit" variant="primary" size="lg" loading={saving}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Company Profile
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
