import { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { GraduationCap, Briefcase, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/axios';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Alert } from '../components/ui/Feedback';

export default function RegisterPage() {
  const { register, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'recruiter' ? 'recruiter' : 'student';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/student'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        companyName: role === 'recruiter' ? companyName.trim() : undefined,
      });
      navigate(created.role === 'recruiter' ? '/recruiter/company' : '/student/profile', {
        replace: true,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex">
      {/* Left Deep Teal institutional panel (desktop) */}
      <div className="hidden lg:flex lg:w-[44%] bg-[#123F3B] text-white flex-col justify-between p-12 border-r border-[#0E3330]">
        <Link to="/">
          <BrandLogo tone="light" />
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#55A99A] mb-3">
            Get Started
          </p>
          <h2 className="text-2xl font-bold leading-snug tracking-tight">
            {role === 'recruiter'
              ? 'Manage campus hiring drives with clean applicant tracking.'
              : 'Build your placement profile and apply with confidence.'}
          </h2>
          <ul className="mt-6 space-y-3 text-sm text-[#CBE0DA]">
            {role === 'recruiter' ? (
              <>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Post internships and full-time openings with eligibility rules.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Inspect applicants, download PDFs, and review AI match insights.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Update hiring stages with notes visible immediately to students.
                </li>
              </>
            ) : (
              <>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Store branch, CGPA, graduation year, and skills in one profile.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Upload your PDF resume once and reuse it across applications.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
                  Analyze your resume against any job description via Gemini AI.
                </li>
              </>
            )}
          </ul>
        </div>

        <p className="text-xs text-[#8DB0A7]">
          CogniPlace · Smart Campus Placement &amp; Internship Hub
        </p>
      </div>

      {/* Right registration form */}
      <div className="flex-1 flex flex-col">
        <header className="lg:hidden border-b border-[#DCE7E3] bg-white h-16 px-4 flex items-center justify-between">
          <Link to="/">
            <BrandLogo tone="dark" size="sm" />
          </Link>
          <Link to="/login" className="text-xs font-semibold text-[#167C72]">
            Sign in
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
          <div className="w-full max-w-[440px] animate-fade-up">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-[#123F3B]">Create your account</h1>
              <p className="mt-1.5 text-sm text-[#71817D]">
                Select your role and complete your registration below.
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE7E3] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(18,63,59,0.04)]">
              {error && (
                <Alert variant="error" className="mb-5">
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <fieldset>
                  <legend className="text-[13px] font-medium text-[#1F302E] mb-2">Account type</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 cursor-pointer transition-colors ${
                        role === 'student'
                          ? 'border-[#167C72] bg-[#E8F2EF] text-[#123F3B]'
                          : 'border-[#DCE7E3] bg-white text-[#526561] hover:border-[#B7CEC6]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="student"
                        checked={role === 'student'}
                        onChange={() => setRole('student')}
                        className="sr-only"
                      />
                      <GraduationCap className="h-4.5 w-4.5 shrink-0 text-[#167C72]" aria-hidden="true" />
                      <span className="text-sm font-semibold">Student</span>
                    </label>

                    <label
                      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 cursor-pointer transition-colors ${
                        role === 'recruiter'
                          ? 'border-[#123F3B] bg-[#E8F2EF] text-[#123F3B]'
                          : 'border-[#DCE7E3] bg-white text-[#526561] hover:border-[#B7CEC6]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="recruiter"
                        checked={role === 'recruiter'}
                        onChange={() => setRole('recruiter')}
                        className="sr-only"
                      />
                      <Briefcase className="h-4.5 w-4.5 shrink-0 text-[#123F3B]" aria-hidden="true" />
                      <span className="text-sm font-semibold">Recruiter / TPO</span>
                    </label>
                  </div>
                </fieldset>

                <Input
                  label="Full name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={role === 'recruiter' ? 'e.g., Priya Sharma' : 'e.g., Aarav Patel'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                {role === 'recruiter' && (
                  <Input
                    label="Company / Organization name"
                    name="companyName"
                    type="text"
                    placeholder="e.g., NovaTech Solutions"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    helperText="Add full company details in the next step."
                  />
                )}

                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="name@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="register-password" className="text-[13px] font-medium text-[#1F302E]">
                    Password <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="register-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={6}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      aria-describedby="reg-password-help"
                      className="w-full rounded-lg border border-[#DCE7E3] bg-white px-3.5 py-2 pr-10 text-sm text-[#1F302E] placeholder:text-[#8A9995] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-[#71817D] hover:text-[#123F3B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p id="reg-password-help" className="text-xs text-[#71817D]">
                    Minimum 6 characters. Stored securely with bcrypt hashing.
                  </p>
                </div>

                <Button
                  type="submit"
                  variant={role === 'recruiter' ? 'accent' : 'primary'}
                  loading={submitting}
                  className="w-full mt-2"
                  size="lg"
                >
                  Create account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>

              <p className="mt-5 pt-4 border-t border-[#E6EFEC] text-center text-[13px] text-[#71817D]">
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-[#167C72] hover:text-[#123F3B]">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
