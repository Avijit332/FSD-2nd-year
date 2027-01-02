import { AlertCircle, CheckCircle2, Info, AlertTriangle, Loader2 } from 'lucide-react';

const ALERT_MAP = {
  error: {
    wrap: 'bg-rose-50 border-rose-200 text-rose-900',
    icon: AlertCircle,
    iconColor: 'text-rose-700',
  },
  success: {
    wrap: 'bg-[#E8F2EF] border-[#BFD9D0] text-[#123F3B]',
    icon: CheckCircle2,
    iconColor: 'text-[#167C72]',
  },
  warning: {
    wrap: 'bg-amber-50 border-amber-200 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-amber-700',
  },
  info: {
    wrap: 'bg-[#F2F7F5] border-[#DCE7E3] text-[#1F302E]',
    icon: Info,
    iconColor: 'text-[#167C72]',
  },
};

export function Alert({ variant = 'info', title, children, className = '' }) {
  const config = ALERT_MAP[variant] || ALERT_MAP.info;
  const Icon = config.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-[13px] ${config.wrap} ${className}`}
    >
      <Icon className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${config.iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-16 text-[#71817D]" role="status">
      <Loader2 className="h-6 w-6 animate-spin text-[#167C72]" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#C7DBD4] bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 rounded-lg bg-[#E8F2EF] p-2.5 text-[#167C72]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#123F3B]">{title}</h3>
      {description && <p className="mt-1 max-w-md text-[13px] text-[#71817D] leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
