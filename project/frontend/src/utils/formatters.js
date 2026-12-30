export const BRANCH_OPTIONS = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE', 'AIDS', 'AIML', 'OTHER'];

export const STATUS_LABELS = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  rejected: 'Rejected',
};

export const STATUS_BADGE_VARIANT = {
  applied: 'info',
  shortlisted: 'warning',
  selected: 'success',
  rejected: 'danger',
};

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateInputValue(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatOpportunityType(type) {
  if (type === 'internship') return 'Internship';
  if (type === 'full-time') return 'Full-Time';
  return type || '—';
}

export function formatWorkMode(mode) {
  if (!mode) return '—';
  return mode.charAt(0).toUpperCase() + mode.slice(1);
}

export function getDaysRemaining(deadlineValue) {
  if (!deadlineValue) return null;
  const end = new Date(deadlineValue);
  end.setHours(23, 59, 59, 999);
  const diffMs = end.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getScoreColor(score) {
  if (score >= 75) {
    return {
      stroke: '#167C72',
      bar: 'bg-[#167C72]',
      text: 'text-[#123F3B]',
      bg: 'bg-[#E8F2EF]',
      badge: 'success',
      label: 'Strong Match',
    };
  }
  if (score >= 50) {
    return {
      stroke: '#55A99A',
      bar: 'bg-[#55A99A]',
      text: 'text-[#1F302E]',
      bg: 'bg-[#EEF6F4]',
      badge: 'warning',
      label: 'Moderate Match',
    };
  }
  return {
    stroke: '#BE123C',
    bar: 'bg-rose-600',
    text: 'text-rose-800',
    bg: 'bg-rose-50',
    badge: 'danger',
    label: 'Needs Alignment',
  };
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
