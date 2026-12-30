import { useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  UserCircle,
  Sparkles,
  Building2,
  PlusCircle,
  FolderKanban,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../ui/BrandLogo';
import { getInitials } from '../../utils/formatters';

const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/jobs', label: 'Opportunities', icon: Briefcase },
  { to: '/student/applications', label: 'My Applications', icon: FileText },
  { to: '/student/profile', label: 'Profile & Resume', icon: UserCircle },
  { to: '/student/ai-analyzer', label: 'Resume Analyzer', icon: Sparkles },
];

const RECRUITER_NAV = [
  { to: '/recruiter', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/recruiter/jobs', label: 'Manage Jobs', icon: FolderKanban },
  { to: '/recruiter/jobs/new', label: 'Post Opportunity', icon: PlusCircle },
  { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
];

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === 'recruiter' ? RECRUITER_NAV : STUDENT_NAV;
  const roleLabel = user?.role === 'recruiter' ? 'Recruiter / TPO' : 'Student Portal';
  const sectionLabel = user?.role === 'recruiter' ? 'Recruitment' : 'Placement Hub';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNavLinks = (onSelect) => (
    <div className="px-3 py-5">
      <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8FB2A9]">
        {sectionLabel}
      </p>
      <nav aria-label="Dashboard navigation" className="flex flex-col gap-0.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onSelect}
            className={({ isActive }) =>
              `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#1B524C] text-white'
                  : 'text-[#C8DBD5] hover:bg-[#194B46] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#55A99A]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#55A99A]' : 'text-[#8FB2A9]'}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );

  const renderSidebarFooter = () => (
    <div className="border-t border-[#1E5650] p-3.5">
      <div className="flex items-center gap-2.5 rounded-lg bg-[#0E3330] px-3 py-2.5 mb-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#167C72] text-xs font-bold text-white">
          {getInitials(user?.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-[#98B9B0]">{user?.email}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#24615B] bg-transparent px-3 py-2 text-xs font-medium text-[#D2E2DD] hover:bg-[#194B46] hover:text-white transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        Sign out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex">
      {/* Desktop Deep Teal sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-[#123F3B] border-r border-[#0E3330]">
        <div className="flex h-16 items-center px-5 border-b border-[#1E5650]">
          <Link to={user?.role === 'recruiter' ? '/recruiter' : '/student'}>
            <BrandLogo tone="light" size="sm" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
        {renderSidebarFooter()}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#123F3B]/50"
          />
          <aside className="relative z-10 flex w-68 max-w-[82vw] flex-col bg-[#123F3B] shadow-2xl animate-slide-in-left">
            <div className="flex h-16 items-center justify-between px-5 border-b border-[#1E5650]">
              <BrandLogo tone="light" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-[#B4CEC6] hover:bg-[#194B46] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks(() => setMobileOpen(false))}</div>
            {renderSidebarFooter()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 min-h-16 border-b border-[#DCE7E3] bg-white">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto w-full">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-lg border border-[#DCE7E3] p-2 text-[#1F302E] hover:bg-[#E8F2EF] cursor-pointer"
              >
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="truncate text-base sm:text-[18px] font-semibold tracking-tight text-[#123F3B]">
                    {title}
                  </h1>
                  <span className="hidden md:inline-flex items-center rounded-md bg-[#E8F2EF] px-2 py-0.5 text-[10.5px] font-semibold text-[#167C72] shrink-0">
                    {roleLabel}
                  </span>
                </div>
                {subtitle && (
                  <p className="hidden sm:block truncate text-xs text-[#71817D] mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>

            {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
