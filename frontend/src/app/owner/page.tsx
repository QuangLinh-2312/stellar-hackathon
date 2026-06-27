"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import DamageClaimModal from "@/components/DamageClaimModal";
import { OwnerRentalCard } from "@/components/RentalCard";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import { useRentals } from "@/hooks/useRentals";
import { getCarNameForRental } from "@/lib/cars";
import { useWallet } from "@/context/WalletContext";
import { contractService } from "@/services/contractService";
import { formatXlm, parseRentalStatus, toStroops } from "@/lib/utils";
import { ShieldAlert, CircleDollarSign, CheckCircle, Clock } from "lucide-react";

export default function OwnerDashboard() {
  const { isConnected, truncatedAddress, publicKey } = useWallet();
  const { rentals, isLoading, error, refresh, setError } = useRentals("owner");
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [claimModal, setClaimModal] = useState<{ id: number; maxDeposit: number } | null>(
    null
  );

  const stats = useMemo(() => {
    const active = rentals.filter((r) => parseRentalStatus(r.status) === "Active").length;
    const pending = rentals.filter(
      (r) => parseRentalStatus(r.status) === "DamageClaimed"
    ).length;
    const completed = rentals.filter(
      (r) => parseRentalStatus(r.status) === "Completed"
    ).length;
    return { active, pending, completed, total: rentals.length };
  }, [rentals]);

  const handleComplete = async (rentalId: number) => {
    if (!publicKey) return;
    setIsProcessing(`complete-${rentalId}`);
    setError(null);
    try {
      await contractService.completeRental(publicKey, rentalId);
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to confirm return.");
    } finally {
      setIsProcessing(null);
    }
  };

  const handleClaimDamage = (rentalId: number) => {
    const rental = rentals.find((r) => Number(r.rental_id) === rentalId);
    if (!rental) return;
    const maxDeposit = parseFloat(formatXlm(rental.deposit_amount));
    setClaimModal({ id: rentalId, maxDeposit });
  };

  const submitClaim = async (amount: number) => {
    if (!publicKey || !claimModal) return;
    setIsProcessing(`claim-${claimModal.id}`);
    setError(null);
    try {
      const scaled = toStroops(amount);
      await contractService.claimDamage(publicKey, claimModal.id, scaled);
      setClaimModal(null);
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to submit damage claim.");
    } finally {
      setIsProcessing(null);
    }
  };

  if (!isConnected) {
    return (
      <PageShell>
        <EmptyState
          icon={ShieldAlert}
          title="Connect your wallet"
          description="Connect Freighter wallet to manage your vehicles and confirm rental returns."
          actionLabel="Explore Cars"
          actionHref="/"
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Owner Dashboard</h1>
        <p className="text-muted text-sm mt-1 font-mono">{truncatedAddress}</p>
      </div>

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Active", value: stats.active, icon: CircleDollarSign, color: "text-green-400" },
          { label: "Pending Claims", value: stats.pending, icon: Clock, color: "text-orange-400" },
          { label: "Completed", value: stats.completed, icon: CheckCircle, color: "text-blue-400" },
          { label: "Total", value: stats.total, icon: CircleDollarSign, color: "text-primary-light" },
        ].map((stat) => (
          <div key={stat.label} className="card p-4 flex items-center gap-3">
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
            <div>
              <p className="text-xs text-muted">{stat.label}</p>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Your Rentals</h2>
          <button
            onClick={() => refresh()}
            className="text-xs text-muted hover:text-white transition-colors"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <LoadingState message="Loading rentals from Stellar..." />
        ) : rentals.length === 0 ? (
          <EmptyState
            icon={CircleDollarSign}
            title="No rentals yet"
            description="When someone rents your car, the transaction will appear here."
            actionLabel="View Available Cars"
            actionHref="/"
          />
        ) : (
          <div className="space-y-4">
            {rentals.map((rental) => (
              <OwnerRentalCard
                key={String(rental.rental_id)}
                rental={rental}
                carName={getCarNameForRental(rental)}
                isProcessing={isProcessing}
                onComplete={handleComplete}
                onClaimDamage={handleClaimDamage}
              />
            ))}
          </div>
        )}
      </section>

      <p className="text-xs text-muted mt-8 text-center">
        Need to rent a car yourself?{" "}
        <Link href="/" className="text-accent hover:underline">
          Go to Explore
        </Link>
      </p>

      {claimModal && (
        <DamageClaimModal
          open
          rentalId={claimModal.id}
          maxDeposit={claimModal.maxDeposit}
          onClose={() => setClaimModal(null)}
          onSubmit={submitClaim}
          isSubmitting={isProcessing === `claim-${claimModal.id}`}
        />
      )}
    </PageShell>
  );
}
