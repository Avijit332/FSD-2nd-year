import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible modal built on the native HTML <dialog> element.
 * Native showModal() handles focus containment, Escape key, ::backdrop, and focus return.
 */
export default function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose?.();
  };

  // Fallback light-dismiss for browsers without native closedby="any"
  const isOutside = (e) => {
    const rect = dialogRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
  };

  const handlePointerDown = (e) => {
    pressedOutsideRef.current = isOutside(e);
  };

  const handlePointerUp = (e) => {
    if (pressedOutsideRef.current && isOutside(e) && !('closedBy' in HTMLDialogElement.prototype)) {
      dialogRef.current?.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby="any"
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={maxWidth}
    >
      <div className="rounded-xl border border-[#DCE7E3] bg-white shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-[#DCE7E3] px-6 py-4 bg-[#F8FAF9]">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-[#123F3B]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#71817D]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#71817D] hover:bg-[#E8F2EF] hover:text-[#123F3B] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[78vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </dialog>
  );
}
