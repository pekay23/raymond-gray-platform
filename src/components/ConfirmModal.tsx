"use client";

import { useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Trash2, HelpCircle, X } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "danger" | "warning" | "default";
  confirmText?: string;
  cancelText?: string;
}

const variantConfig = {
  danger: {
    icon: <Trash2 className="w-5 h-5" />,
    iconBg: "bg-destructive/10",
    iconColor: "text-destructive",
    confirmBg: "bg-destructive text-destructive-foreground hover:opacity-90",
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5" />,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-500",
    confirmBg: "bg-amber-500 text-white hover:opacity-90",
  },
  default: {
    icon: <HelpCircle className="w-5 h-5" />,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    confirmBg: "bg-primary text-primary-foreground hover:opacity-90",
  },
};

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  variant = "default",
  confirmText = "Confirm",
  cancelText = "Cancel",
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const config = variantConfig[variant];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    },
    [onCancel]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      cancelRef.current?.focus();
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeyDown]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={onCancel}
            role="presentation"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-message"
            className="relative bg-card rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 border border-border"
          >
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-accent transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className={`w-14 h-14 ${config.iconBg} rounded-2xl flex items-center justify-center mb-5 ${config.iconColor} border border-current/10 shadow-sm`}>
                {config.icon}
              </div>
              <h3 id="confirm-modal-title" className="text-xl font-extrabold text-foreground mb-3 leading-tight">
                {title}
              </h3>
              <p id="confirm-modal-message" className="text-muted-foreground text-sm font-medium mb-8 leading-relaxed">
                {message}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  ref={cancelRef}
                  onClick={onCancel}
                  className="flex-1 px-5 py-2.5 bg-accent text-foreground font-bold rounded-xl hover:bg-accent/80 transition-all text-sm active:scale-95"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`flex-1 px-5 py-2.5 font-bold rounded-xl transition-all text-sm shadow-lg shadow-primary/10 active:scale-95 ${config.confirmBg}`}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
