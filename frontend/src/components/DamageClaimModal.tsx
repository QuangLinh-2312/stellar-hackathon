"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface DamageClaimModalProps {
  open: boolean;
  rentalId: number;
  maxDeposit: number;
  onClose: () => void;
  onSubmit: (amount: number) => void;
  isSubmitting: boolean;
}

export default function DamageClaimModal({
  open,
  rentalId,
  maxDeposit,
  onClose,
  onSubmit,
  isSubmitting,
}: DamageClaimModalProps) {
  const [amount, setAmount] = useState("");

  if (!open) return null;

  const parsed = parseFloat(amount);
  const valid = !Number.isNaN(parsed) && parsed > 0 && parsed <= maxDeposit;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative card w-full max-w-md p-6 space-y-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Report Damage</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted">
          Enter the damage amount for rental #{rentalId}. Maximum:{" "}
          <span className="font-mono text-accent">{maxDeposit} XLM</span>
        </p>

        <div>
          <label htmlFor="damage-amount" className="text-xs text-muted font-semibold uppercase">
            Amount (XLM)
          </label>
          <input
            id="damage-amount"
            type="number"
            min={0.01}
            max={maxDeposit}
            step={0.01}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 20"
            className="mt-1.5 w-full px-4 py-2.5 rounded-lg bg-white/5 border border-[var(--color-border)] focus:outline-none focus:border-primary/50 font-mono"
          />
        </div>

        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">
            Cancel
          </button>
          <button
            disabled={!valid || isSubmitting}
            onClick={() => onSubmit(parsed)}
            className="btn-primary flex-1 py-2.5 text-sm"
          >
            {isSubmitting ? "Submitting..." : "Submit Claim"}
          </button>
        </div>
      </div>
    </div>
  );
}
