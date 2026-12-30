import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/axios';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Alert } from '../components/ui/Feedback';

export default function LoginPage() {
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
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
    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      const destination =
        location.state?.from?.pathname ||
        (loggedInUser.role === 'recruiter' ? '/recruiter' : '/student');
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex">
      {/* Left Deep Teal institutional panel (desktop) */}
      <div className="hidden lg:flex lg:w-[44%] bg-[#123F3B] text-white flex-col justify-between p-12 border-r border-[#0E3330]">
        <Link to="/">
          <BrandLogo tone="light" size="lg"  />
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#55A99A] mb-3">
            Campus Placement Workspace
          </p>
          <h2 className="text-2xl font-bold leading-snug tracking-tight">
            One platform for campus drives, resume screening, and transparent hiring status.
          </h2>
          <ul className="mt-6 space-y-3 text-sm text-[#CBE0DA]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
              Role-specific dashboards for Students and Recruiters / TPO.
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
              Server-verified eligibility checks and PDF resume processing.
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#55A99A] shrink-0 mt-0.5" aria-hidden="true" />
              Advisory Gemini AI matching that never auto-rejects candidates.
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#8DB0A7]">
          CogniPlace · Smart Campus Placement &amp; Internship Hub
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col">
        <header className="lg:hidden border-b border-[#DCE7E3] bg-white h-16 px-4 flex items-center justify-between">
          <Link to="/">
            <BrandLogo tone="dark" size="lg" />
          </Link>
          <Link to="/register" className="text-xs font-semibold text-[#167C72]">
            Create account
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12">
          <div className="w-full max-w-[410px] animate-fade-up">
            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-[#123F3B]">Sign in to CogniPlace</h1>
              <p className="mt-1.5 text-sm text-[#71817D]">
                Enter your email and password to access your portal.
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE7E3] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(18,63,59,0.04)]">
              {error && (
                <Alert variant="error" className="mb-5">
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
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
                  <label htmlFor="login-password" className="text-[13px] font-medium text-[#1F302E]">
                    Password <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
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
                </div>

                <Button type="submit" loading={submitting} className="w-full mt-2" size="lg">
                  Sign in
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>

              <p className="mt-5 pt-4 border-t border-[#E6EFEC] text-center text-[13px] text-[#71817D]">
                New to CogniPlace?{' '}
                <Link to="/register" className="font-semibold text-[#167C72] hover:text-[#123F3B]">
                  Create an account
                </Link>
              </p>
            </div>

            {/* Clearly labeled demo credentials */}
            <div className="mt-5 rounded-lg border border-[#DCE7E3] bg-[#F3F8F6] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526561] mb-2">
                Seeded demo accounts (click to fill)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('student@cogniplace.demo');
                    setPassword('Demo@123');
                  }}
                  className="rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-left hover:border-[#55A99A] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#123F3B]">Student Demo</p>
                  <p className="truncate text-[11px] text-[#71817D]">student@cogniplace.demo</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('recruiter@cogniplace.demo');
                    setPassword('Demo@123');
                  }}
                  className="rounded-lg border border-[#DCE7E3] bg-white px-3 py-2 text-left hover:border-[#55A99A] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#123F3B]">Recruiter / TPO Demo</p>
                  <p className="truncate text-[11px] text-[#71817D]">recruiter@cogniplace.demo</p>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
