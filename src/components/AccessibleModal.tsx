import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useBirthdayConfig } from "../context/ConfigContext";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  panelClassName?: string;
}

/**
 * Focus-trapping, Escape-closing, focus-restoring scrapbook modal wrapper.
 * Prevents background scroll while open, compensates scrollbar width to prevent layout jump,
 * and restores focus cleanly upon closing.
 */
export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  ariaLabel,
  children,
  maxWidthClass = "max-w-lg",
  panelClassName = "paper-surface border-2 border-[#c9a45c] p-6 sm:p-8",
}) => {
  const { effectiveMotionEnabled } = useBirthdayConfig();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    // Focus the close button or first focusable control inside the dialog
    const focusTimer = window.setTimeout(() => {
      const root = dialogRef.current;
      if (!root) return;
      const focusable = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        root.focus();
      }
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.24, ease: MOTION_EASE.silk } }}
          exit={{ opacity: 0, transition: { duration: 0.18, ease: MOTION_EASE.exit } }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#120508]/84 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            tabIndex={-1}
            initial={
              effectiveMotionEnabled
                ? { opacity: 0, scale: 0.95, y: 14 }
                : { opacity: 0 }
            }
            animate={
              effectiveMotionEnabled
                ? {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: {
                      ...MOTION_SPRING.paper,
                      opacity: { duration: 0.22, ease: MOTION_EASE.silk },
                    },
                  }
                : { opacity: 1, transition: { duration: 0.14 } }
            }
            exit={
              effectiveMotionEnabled
                ? {
                    opacity: 0,
                    scale: 0.96,
                    y: 8,
                    transition: { duration: 0.17, ease: MOTION_EASE.exit },
                  }
                : { opacity: 0, transition: { duration: 0.12 } }
            }
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${maxWidthClass} max-h-[90dvh] overflow-y-auto rounded-sm shadow-[0_28px_65px_rgba(0,0,0,0.85)] ${panelClassName}`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${ariaLabel}`}
              className="sticky top-0 float-right z-20 min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-full bg-[#e8dcc4]/90 text-[#5c0f1e] hover:bg-[#8b1a2b] hover:text-[#f3e6e0] transition-colors cursor-pointer shadow-xs"
            >
              <X className="w-5 h-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
