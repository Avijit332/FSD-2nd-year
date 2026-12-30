import { useId } from 'react';

export function Select({
  label,
  error,
  helperText,
  id,
  required = false,
  children,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const helperId = helperText ? `${selectId}-help` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-[13px] font-medium text-[#1F302E]">
          {label}
          {required && (
            <span className="text-rose-600 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#1F302E] transition-colors focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15 disabled:bg-[#F2F6F4] disabled:text-[#71817D] ${
          error ? 'border-rose-600' : 'border-[#DCE7E3] hover:border-[#C0D4CD]'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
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

export function Textarea({
  label,
  error,
  helperText,
  id,
  required = false,
  rows = 4,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const helperId = helperText ? `${textareaId}-help` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-[13px] font-medium text-[#1F302E]">
          {label}
          {required && (
            <span className="text-rose-600 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1F302E] placeholder:text-[#8A9995] transition-colors focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15 resize-y ${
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
