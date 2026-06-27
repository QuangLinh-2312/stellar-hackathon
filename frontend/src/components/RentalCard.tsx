"use client";

import StatusBadge from "@/components/ui/StatusBadge";
import ActionIcon from "@/components/ui/ActionIcon";
import { formatXlm, parseRentalStatus, truncateAddress, ASSET_SYMBOL } from "@/lib/utils";
import { CheckCircle, Clock, Scale, Wrench } from "lucide-react";

export interface RentalData {
  rental_id: number | bigint;
  renter: string;
  owner: string;
  deposit_amount: bigint | number;
  damage_amount?: bigint | number;
  status: unknown;
}

interface OwnerRentalCardProps {
  rental: RentalData;
  carName: string;
  isProcessing: string | null;
  onComplete: (id: number) => void;
  onClaimDamage: (id: number) => void;
}

export function OwnerRentalCard({
  rental,
  carName,
  isProcessing,
  onComplete,
  onClaimDamage,
}: OwnerRentalCardProps) {
  const id = Number(rental.rental_id);
  const status = parseRentalStatus(rental.status);
  const deposit = formatXlm(rental.deposit_amount);
  const damage = rental.damage_amount ? formatXlm(rental.damage_amount) : null;

  return (
    <div className="card p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-lg">{carName}</h3>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-muted">
            Rental #{id} · Deposit: <span className="font-mono text-accent">{deposit} {ASSET_SYMBOL}</span>
          </p>
          <p className="text-xs font-mono text-muted truncate">
            Renter: {truncateAddress(rental.renter, 6)}
          </p>
        </div>
      </div>

      {status === "Active" && (
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            type="button"
            disabled={!!isProcessing}
            onClick={() => onComplete(id)}
            className="btn-success flex-1 px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <ActionIcon
              loading={isProcessing === `complete-${id}`}
              icon={CheckCircle}
            />
            Confirm Return
          </button>
          <button
            type="button"
            disabled={!!isProcessing}
            onClick={() => onClaimDamage(id)}
            className="btn-secondary flex-1 px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <ActionIcon
              loading={isProcessing === `claim-${id}`}
              icon={Wrench}
            />
            Report Damage
          </button>
        </div>
      )}

      {status === "DamageClaimed" && damage && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 text-sm">
          <Clock className="w-5 h-5 text-orange-400 shrink-0" />
          <p className="text-orange-200">
            Waiting for renter to accept damage claim of{" "}
            <span className="font-mono font-semibold">{damage} {ASSET_SYMBOL}</span>
          </p>
        </div>
      )}
    </div>
  );
}

interface RenterRentalCardProps {
  rental: RentalData;
  carName: string;
  isProcessing: boolean;
  onAccept: (id: number) => void;
  onDispute: (id: number) => void;
}

export function RenterRentalCard({
  rental,
  carName,
  isProcessing,
  onAccept,
  onDispute,
}: RenterRentalCardProps) {
  const id = Number(rental.rental_id);
  const status = parseRentalStatus(rental.status);
  const deposit = formatXlm(rental.deposit_amount);
  const damage =
    rental.damage_amount && Number(rental.damage_amount) > 0
      ? formatXlm(rental.damage_amount)
      : null;

  return (
    <div className="card p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-lg">{carName}</h3>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-muted">Rental #{id}</p>
          <p className="text-xs font-mono text-muted truncate">
            Owner: {truncateAddress(rental.owner, 6)}
          </p>
        </div>

        <div className="flex gap-6 sm:gap-8 shrink-0">
          <div>
            <p className="text-[10px] text-muted uppercase font-semibold">Locked</p>
            <p className="font-mono text-accent font-semibold">{deposit} {ASSET_SYMBOL}</p>
          </div>
          {damage && (
            <div>
              <p className="text-[10px] text-red-400 uppercase font-semibold">Claim</p>
              <p className="font-mono text-red-400 font-semibold">{damage} {ASSET_SYMBOL}</p>
            </div>
          )}
        </div>
      </div>

      {status === "Active" && (
        <div className="flex items-center gap-2 text-sm text-muted p-3 rounded-lg bg-white/5">
          <Clock className="w-4 h-4 shrink-0" />
          Waiting for owner to confirm car return
        </div>
      )}

      {status === "DamageClaimed" && (
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onAccept(id)}
            className="btn-primary flex-1 px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <ActionIcon loading={isProcessing} icon={CheckCircle} />
            Accept & Settle
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onDispute(id)}
            className="btn-secondary flex-1 px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <ActionIcon loading={isProcessing} icon={Scale} />
            Dispute
          </button>
        </div>
      )}

      {status === "Disputed" && (
        <div className="flex items-center gap-2 text-sm text-red-300 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <Scale className="w-4 h-4 shrink-0" />
          Dispute raised — waiting for admin resolution
        </div>
      )}
    </div>
  );
}

interface AdminDisputeCardProps {
  rental: RentalData;
  carName: string;
  isProcessing: boolean;
  onResolve: (id: number) => void;
}

export function AdminDisputeCard({
  rental,
  carName,
  isProcessing,
  onResolve,
}: AdminDisputeCardProps) {
  const id = Number(rental.rental_id);
  const deposit = formatXlm(rental.deposit_amount);
  const damage =
    rental.damage_amount && Number(rental.damage_amount) > 0
      ? formatXlm(rental.damage_amount)
      : null;

  return (
    <div className="card p-5 sm:p-6 space-y-4 border-red-500/20">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold text-lg">{carName}</h3>
        <StatusBadge status="Disputed" />
      </div>
      <p className="text-sm text-muted">
        Rental #{id} · Deposit: <span className="font-mono text-accent">{deposit} {ASSET_SYMBOL}</span>
      </p>
      {damage && (
        <p className="text-sm text-orange-300">
          Owner claimed: <span className="font-mono">{damage} {ASSET_SYMBOL}</span>
        </p>
      )}
      <p className="text-xs font-mono text-muted">
        Owner: {truncateAddress(rental.owner, 6)} · Renter:{" "}
        {truncateAddress(rental.renter, 6)}
      </p>
      <button
        type="button"
        disabled={isProcessing}
        onClick={() => onResolve(id)}
        className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-2"
      >
        <ActionIcon loading={isProcessing} icon={Scale} />
        Resolve Dispute
      </button>
    </div>
  );
}
