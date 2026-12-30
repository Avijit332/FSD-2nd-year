import { useId } from 'react';

export default function Input({
  label,
  error,
  helperText,
  id,
  required = false,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = helperText ? `${inputId}-help` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-[#1F302E]">
          {label}
          {required && (
            <span className="text-rose-600 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#1F302E] placeholder:text-[#8A9995] transition-colors focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15 disabled:bg-[#F2F6F4] disabled:text-[#71817D] ${
          error ? 'border-rose-600' : 'border-[#DCE7E3] hover:border-[#C0D4CD]'
        } ${className}`}
        {...props}
      />
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[#71817D]">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-rose-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
