"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface ResolveDisputeModalProps {
  open: boolean;
  rentalId: number;
  totalDeposit: number;
  onClose: () => void;
  onSubmit: (ownerAmount: number, renterAmount: number) => void;
  isSubmitting: boolean;
}

export default function ResolveDisputeModal({
  open,
  rentalId,
  totalDeposit,
  onClose,
  onSubmit,
  isSubmitting,
}: ResolveDisputeModalProps) {
  const [ownerAmount, setOwnerAmount] = useState("");

  if (!open) return null;

  const owner = parseFloat(ownerAmount);
  const renter = totalDeposit - owner;
  const valid =
    !Number.isNaN(owner) &&
    owner >= 0 &&
    owner <= totalDeposit &&
    Math.abs(owner + renter - totalDeposit) < 0.001;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative card w-full max-w-md p-6 space-y-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Resolve Dispute</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted">
          Rental #{rentalId} · Total deposit:{" "}
          <span className="font-mono text-accent">{totalDeposit} XLM</span>
        </p>

        <div>
          <label
            htmlFor="owner-amount"
            className="text-xs text-muted font-semibold uppercase"
          >
            Owner receives (XLM)
          </label>
          <input
            id="owner-amount"
            type="number"
            min={0}
            max={totalDeposit}
            step={0.01}
            value={ownerAmount}
            onChange={(e) => setOwnerAmount(e.target.value)}
            placeholder="e.g. 40"
            className="mt-1.5 w-full px-4 py-2.5 rounded-lg bg-white/5 border border-[var(--color-border)] focus:outline-none focus:border-primary/50 font-mono"
          />
          {!Number.isNaN(owner) && ownerAmount !== "" && (
            <p className="text-xs text-muted mt-2">
              Renter receives:{" "}
              <span className="font-mono text-accent">
                {renter >= 0 ? renter.toFixed(2) : "—"} XLM
              </span>
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">
            Cancel
          </button>
          <button
            disabled={!valid || isSubmitting}
            onClick={() => onSubmit(owner, renter)}
            className="btn-primary flex-1 py-2.5 text-sm"
          >
            {isSubmitting ? "Submitting..." : "Resolve"}
          </button>
        </div>
      </div>
    </div>
  );
}
