import { useEffect, useId, useRef } from "react";

import { createPortal } from "react-dom";
import { X } from "lucide-react";
import cn from "../../utils/cn.js";

import { lockBodyScroll } from "../../utils/bodyScrollLock.js";

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-6xl",
};

const Modal = ({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
  className,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !open) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    return lockBodyScroll();
  }, [open]);

  const handleCancel = (e) => {
    e.preventDefault();

    if (closeOnEscape) {
      onClose?.();
    }
  };

  const handleBackdropClick = (e) => {
    if (closeOnBackdrop && e.target === e.currentTarget) {
      onClose?.();
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? "Dialog" : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={cn(
        "fixed inset-0 m-auto",
        "max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)]",
        "sm:max-h-[90dvh] sm:w-[calc(100%-2rem)]",
        "overflow-hidden rounded-xl sm:rounded-2xl",
        "border border-slate-200 bg-white",
        "p-0 shadow-2xl",
        "backdrop:bg-slate-950/50",
        sizes[size] || sizes.md,
        className,
      )}
    >
      <div className="flex max-h-[calc(100dvh-1rem)] min-w-0 flex-col sm:max-h-[90dvh]">
        {(title || description || showCloseButton) && (
          <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
            <div className="min-w-0">
              {title && (
                <h2
                  id={titleId}
                  className="text-lg font-semibold text-slate-900"
                >
                  {title}
                </h2>
              )}

              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-slate-500">
                  {description}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-indigo-500"
              >
                <X size={20} />
              </button>
            )}
          </header>
        )}

        <div className="builder-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {children}
        </div>

        {footer && (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 p-3 sm:gap-3 sm:p-4">
            {footer}
          </footer>
        )}
      </div>
    </dialog>,

    document.body,
  );
};

export default Modal;
