import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
  Users,
  ShieldCheck,
  Briefcase,
  Building2,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';

const CAPABILITIES = [
  {
    icon: Briefcase,
    title: 'Structured Campus Placement Drives',
    description:
      'Publish full-time roles and internships with explicit eligibility rules—minimum CGPA, allowed branches, graduation cohorts, active backlogs, and deadlines.',
  },
  {
    icon: FileText,
    title: 'PDF Resume Processing & Verification',
    description:
      'Students upload a single PDF resume that is validated, safely stored, and parsed into readable text so recruiters and AI analysis work from the same document.',
  },
  {
    icon: Sparkles,
    title: 'Role-Specific Resume Matching',
    description:
      'Powered by the Google Gemini API, every resume can be evaluated against a specific job description to surface a score out of 100, matched skills, and missing requirements.',
  },
  {
    icon: Users,
    title: 'Fair Candidate Tracking Workflow',
    description:
      'Recruiters and TPO coordinators review applicants in structured tables, inspect resumes, and update statuses manually from Applied through Shortlisted, Selected, or Rejected.',
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Register your role',
    detail: 'Create an authenticated Student or Recruiter / TPO account in under a minute.',
  },
  {
    step: '02',
    title: 'Build academic or company profile',
    detail: 'Students record CGPA, branch, skills, and upload their PDF resume. Recruiters set up company details and openings.',
  },
  {
    step: '03',
    title: 'Verify eligibility & match skills',
    detail: 'Eligibility rules are evaluated automatically before applying; Gemini AI compares resume text with role requirements.',
  },
  {
    step: '04',
    title: 'Review & hire transparently',
    detail: 'Recruiters download resumes, review advisory AI insights, and publish status updates with notes visible to students.',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/student'} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#1F302E] flex flex-col">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCE7E3] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="CogniPlace home">
            <BrandLogo tone="dark" />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-[#526561]">
            <a href="#capabilities" className="hover:text-[#123F3B] transition-colors">
              Platform
            </a>
            <a href="#how-it-works" className="hover:text-[#123F3B] transition-colors">
              How it works
            </a>
            <a href="#portals" className="hover:text-[#123F3B] transition-colors">
              For Students &amp; TPO
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero section */}
        <section className="border-b border-[#DCE7E3] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left copy */}
              <div className="lg:col-span-6 animate-fade-up">
                <p className="inline-flex items-center gap-2 rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-2.5 py-1 text-[11.5px] font-semibold text-[#123F3B] mb-5">
                  University Placement &amp; Internship Management
                </p>

                <h1 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#123F3B] leading-[1.15]">
                  Campus recruitment, organized around clarity and merit.
                </h1>

                <p className="mt-4 text-[15.5px] leading-relaxed text-[#526561] max-w-xl">
                  CogniPlace replaces scattered spreadsheets and email threads with a single placement portal. Students check eligibility and analyze their resumes; recruiters and placement offices manage drives, applicants, and hiring decisions from one workspace.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link to="/register?role=student">
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      Enter as Student
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link to="/register?role=recruiter">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                      Recruiter / TPO Portal
                    </Button>
                  </Link>
                </div>

                <div className="mt-7 pt-6 border-t border-[#E6EFEC] flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#71817D]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                    Real PDF resume parsing
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                    Manual, bias-aware review
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#167C72]" aria-hidden="true" />
                    Google Gemini skill analysis
                  </span>
                </div>
              </div>

              {/* Right crisp illustrative product preview */}
              <div className="lg:col-span-6 animate-fade-in">
                <div className="rounded-xl border border-[#DCE7E3] bg-[#F8FAF9] p-2.5 shadow-[0_8px_30px_-16px_rgba(18,63,59,0.18)]">
                  <div className="rounded-lg border border-[#DCE7E3] bg-white overflow-hidden">
                    {/* Preview header bar */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#DCE7E3] bg-[#123F3B]">
                      <div className="flex items-center gap-2 text-white text-xs font-semibold">
                        <span className="h-2 w-2 rounded-full bg-[#55A99A]" aria-hidden="true" />
                        Campus Drive Workspace
                      </div>
                      <span className="text-[11px] text-[#B4CEC6]">Illustrative Preview</span>
                    </div>

                    {/* Preview posting summary */}
                    <div className="px-5 py-4 border-b border-[#E6EFEC] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#167C72]">
                          Active Posting
                        </p>
                        <h2 className="text-sm font-semibold text-[#123F3B] mt-0.5">
                          Full-Stack Developer Intern
                        </h2>
                        <p className="text-xs text-[#71817D] mt-0.5">
                          NovaTech Solutions · Hybrid · Bengaluru · Min CGPA 7.0
                        </p>
                      </div>
                      <span className="rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-2 py-0.5 text-[11px] font-semibold text-[#123F3B] shrink-0">
                        Open
                      </span>
                    </div>

                    {/* Preview candidate table */}
                    <div className="px-5 py-3.5">
                      <div className="flex items-center justify-between mb-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71817D]">
                          Candidate Snapshot
                        </p>
                        <p className="text-[11px] text-[#71817D]">Human decision required</p>
                      </div>

                      <div className="divide-y divide-[#EEF3F1] text-xs">
                        {[
                          { name: 'Aarav Patel', meta: 'CSE · 8.4 CGPA', score: 86, status: 'Shortlisted', pill: 'bg-amber-50 text-amber-800 border-amber-200' },
                          { name: 'Meera Nair', meta: 'IT · 8.9 CGPA', score: 91, status: 'Selected', pill: 'bg-[#E8F2EF] text-[#123F3B] border-[#B6D8CE]' },
                          { name: 'Rohan Verma', meta: 'ECE · 7.8 CGPA', score: 68, status: 'Applied', pill: 'bg-sky-50 text-sky-800 border-sky-200' },
                        ].map((row) => (
                          <div key={row.name} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1F302E] truncate">{row.name}</p>
                              <p className="text-[11px] text-[#71817D] tabular-nums">{row.meta}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="hidden sm:flex items-center gap-2 w-28">
                                <div className="flex-1 h-1.5 rounded-full bg-[#E8F2EF] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#167C72]"
                                    style={{ width: `${row.score}%` }}
                                  />
                                </div>
                                <span className="text-[11px] font-semibold text-[#123F3B] tabular-nums w-6 text-right">
                                  {row.score}
                                </span>
                              </div>
                              <span className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${row.pill}`}>
                                {row.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Preview skill tags footer */}
                    <div className="px-5 py-3 bg-[#F8FAF9] border-t border-[#E6EFEC] flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#71817D] font-medium mr-1">Matched:</span>
                      {['React', 'Node.js', 'MongoDB', 'REST APIs'].map((s) => (
                        <span key={s} className="rounded bg-[#E8F2EF] text-[#123F3B] px-2 py-0.5 font-medium">
                          {s}
                        </span>
                      ))}
                      <span className="text-[#71817D] font-medium ml-2 mr-1">Gap:</span>
                      <span className="rounded bg-rose-50 text-rose-800 border border-rose-200/80 px-2 py-0.5 font-medium">
                        Docker
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet standards bar */}
        <section className="border-b border-[#DCE7E3] bg-[#E8F2EF]/65">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
              {[
                { label: 'Two Dedicated Portals', sub: 'Student & Recruiter / TPO' },
                { label: 'Server-Enforced Rules', sub: 'CGPA, branch, year & deadlines' },
                { label: 'Verified PDF Processing', sub: 'Multer + pdf-parse pipeline' },
                { label: 'Responsible AI Scoring', sub: 'Advisory only, never auto-rejects' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[13px] font-semibold text-[#123F3B]">{item.label}</p>
                  <p className="text-xs text-[#596D68] mt-0.5">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities — structured grid with crisp borders instead of bubble cards */}
        <section id="capabilities" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#167C72]">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl sm:text-[30px] font-bold tracking-tight text-[#123F3B]">
              Built specifically for campus placement workflows
            </h2>
            <p className="mt-2 text-[14.5px] text-[#526561] leading-relaxed">
              Every module maps directly to how students prepare applications and how Training &amp; Placement Offices coordinate campus drives.
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE7E3] bg-white grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#DCE7E3] overflow-hidden">
            {CAPABILITIES.map(({ icon: Icon, title, description }, index) => (
              <div
                key={title}
                className={`p-7 ${
                  index % 2 === 1 ? 'md:border-l md:border-[#DCE7E3]' : ''
                } ${index >= 2 ? 'md:border-t md:border-[#DCE7E3]' : ''}`}
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F2EF] text-[#167C72]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#123F3B]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#586A66]">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works — Soft Seafoam band */}
        <section id="how-it-works" className="border-y border-[#DCE7E3] bg-[#E8F2EF]/55">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#167C72]">
                Workflow
              </p>
              <h2 className="mt-2 text-2xl sm:text-[30px] font-bold tracking-tight text-[#123F3B]">
                From profile setup to final selection
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-[#D4E3DE] bg-white p-6 flex flex-col"
                >
                  <span className="text-xs font-bold text-[#167C72] tabular-nums tracking-wider">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-[15px] font-semibold text-[#123F3B]">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#586A66]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Role Entry Panels */}
        <section id="portals" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#DCE7E3] bg-white p-8 flex flex-col">
              <div className="flex items-center gap-2.5 text-[#167C72] mb-4">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                  Student Portal
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#123F3B]">
                Prepare stronger applications for every drive
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#4F615D] flex-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Maintain roll number, branch, CGPA, graduation year, backlogs, and skills.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Browse internships and jobs with clear eligibility pass/fail indicators.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Upload your PDF resume and receive Gemini AI matched &amp; missing skill feedback.</span>
                </li>
              </ul>
              <div className="mt-7 pt-5 border-t border-[#E6EFEC] flex items-center gap-3">
                <Link to="/register?role=student">
                  <Button variant="primary">Create student account</Button>
                </Link>
                <Link to="/login" className="text-sm font-medium text-[#167C72] hover:text-[#123F3B]">
                  Sign in
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE7E3] bg-white p-8 flex flex-col">
              <div className="flex items-center gap-2.5 text-[#123F3B] mb-4">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                  Recruiter / TPO Portal
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#123F3B]">
                Run structured drives and screen efficiently
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#4F615D] flex-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#123F3B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Create, edit, pause, or remove job and internship postings anytime.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#123F3B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Review candidate tables with CGPA, branch, PDF resume access, and match scores.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#123F3B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Update statuses manually (Applied, Shortlisted, Selected, Rejected) with notes.</span>
                </li>
              </ul>
              <div className="mt-7 pt-5 border-t border-[#E6EFEC] flex items-center gap-3">
                <Link to="/register?role=recruiter">
                  <Button variant="accent">Create recruiter account</Button>
                </Link>
                <Link to="/login" className="text-sm font-medium text-[#123F3B] hover:text-[#167C72]">
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Deep Teal grounded footer */}
      <footer className="bg-[#123F3B] text-[#C8DBD5] border-t border-[#0E3330]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandLogo tone="light" size="sm" />
            <p className="mt-2.5 text-xs text-[#9BBAB2] max-w-sm">
              Smart Campus Placement &amp; Internship Hub designed for transparent student hiring and academic placement cells.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#B8D0C9]">
            <Link to="/login" className="hover:text-white transition-colors">Sign in</Link>
            <Link to="/register?role=student" className="hover:text-white transition-colors">Student Registration</Link>
            <Link to="/register?role=recruiter" className="hover:text-white transition-colors">Recruiter / TPO</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
