export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-lg border border-[#DCE7E3] bg-white shadow-[0_1px_2px_rgba(18,63,59,0.03)] ${
        hover ? 'surface-interactive' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

const BADGE_STYLES = {
  neutral: 'bg-[#F2F6F4] text-[#4E5F5B] border-[#DCE7E3]',
  primary: 'bg-[#E8F2EF] text-[#123F3B] border-[#C9DFD7]',
  accent: 'bg-[#EEF6F4] text-[#167C72] border-[#C5DDD7]',
  success: 'bg-[#E6F4F0] text-[#123F3B] border-[#B6D8CE]',
  warning: 'bg-amber-50 text-amber-800 border-amber-200/90',
  info: 'bg-sky-50 text-sky-800 border-sky-200/90',
  danger: 'bg-rose-50 text-rose-800 border-rose-200/90',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap leading-4 ${
        BADGE_STYLES[variant] || BADGE_STYLES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatCard({ label, value, helper, icon: Icon }) {
  return (
    <div className="px-5 py-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#71817D]">{label}</p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#123F3B] tabular-nums">{value}</p>
        {helper && <p className="mt-0.5 text-xs text-[#71817D] truncate">{helper}</p>}
      </div>
      {Icon && (
        <div className="rounded-lg bg-[#E8F2EF] p-2 text-[#167C72] shrink-0">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

/**
 * Clean bordered horizontal KPI strip — avoids card-grid bloat for ordinary metrics.
 */
export function StatStrip({ children, className = '' }) {
  return (
    <div
      className={`rounded-lg border border-[#DCE7E3] bg-white grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-[#DCE7E3] lg:divide-x [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-[#DCE7E3] lg:[&>*:nth-child(even)]:border-l-0 ${className}`}
    >
      {children}
    </div>
  );
}
