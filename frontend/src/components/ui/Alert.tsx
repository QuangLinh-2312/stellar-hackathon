"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface AlertProps {
  type: "error" | "success" | "info";
  message: string;
  onDismiss?: () => void;
}

const styles = {
  error: "bg-red-500/10 border-red-500/25 text-red-300",
  success: "bg-green-500/10 border-green-500/25 text-green-300",
  info: "bg-blue-500/10 border-blue-500/25 text-blue-300",
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: AlertCircle,
};

export default function Alert({ type, message, onDismiss }: AlertProps) {
  const Icon = icons[type];
  return (
    <div
      className={`animate-fade-in flex items-start gap-3 p-4 rounded-xl border text-sm ${styles[type]}`}
      role="alert"
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <p className="flex-1 leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 transition-colors"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
