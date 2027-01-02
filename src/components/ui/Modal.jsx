"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import {
  backdropVariants,
  drawerRightVariants,
  modalVariants,
} from "@/lib/motion-config";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  variant = "drawer",
}) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move initial focus inside dialog once mounted
    const focusTimer = setTimeout(() => {
      const firstFocusable = panelRef.current?.querySelector(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
    }, 30);

    const handleKey = (e) => {
      if (e.key === "Escape") {
        onClose?.();
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const nodes = panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
      if (
        triggerRef.current &&
        typeof triggerRef.current.focus === "function"
      ) {
        triggerRef.current.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            key="modal-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-espresso/30 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {variant === "drawer" ? (
            <motion.aside
              ref={panelRef}
              key="modal-drawer"
              variants={drawerRightVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-cream shadow-[var(--shadow-warm)]"
              role="dialog"
              aria-modal="true"
              aria-label={title}
            >
              <div className="flex items-start justify-between border-b border-line px-6 py-5">
                <div>
                  <h2 className="font-serif text-[24px] font-medium leading-tight text-espresso">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-1 text-[13px] text-muted">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            </motion.aside>
          ) : (
            <motion.div
              ref={panelRef}
              key="modal-dialog"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative z-10 m-auto w-full max-w-lg rounded-2xl border border-line bg-cream p-6 shadow-[var(--shadow-warm)]"
              role="dialog"
              aria-modal="true"
              aria-label={title}
            >
              <div className="flex items-start justify-between border-b border-line pb-4">
                <div>
                  <h2 className="font-serif text-[24px] font-medium text-espresso">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-1 text-[13px] text-muted">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="pt-5">{children}</div>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
