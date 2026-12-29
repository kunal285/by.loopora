"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import {
  backdropVariants,
  drawerRightVariants,
  modalVariants,
} from "@/lib/motion-config";

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  variant = "drawer",
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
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
                  className="rounded-full p-2 text-espresso transition-colors hover:bg-sand cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            </motion.aside>
          ) : (
            <motion.div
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
                  className="rounded-full p-2 text-espresso transition-colors hover:bg-sand cursor-pointer"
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
