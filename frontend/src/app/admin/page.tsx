"use client";

import { useState } from "react";
import PageShell from "@/components/PageShell";
import { AdminDisputeCard } from "@/components/RentalCard";
import ResolveDisputeModal from "@/components/ResolveDisputeModal";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import { useRentals } from "@/hooks/useRentals";
import { getCarNameForRental } from "@/lib/cars";
import { useWallet } from "@/context/WalletContext";
import { contractService } from "@/services/contractService";
import { formatXlm, toStroops } from "@/lib/utils";
import { ShieldAlert, Scale } from "lucide-react";

export default function AdminDashboard() {
  const { isConnected, isAdmin, truncatedAddress, publicKey } = useWallet();
  const { rentals, isLoading, error, refresh, setError } = useRentals("disputed");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [resolveModal, setResolveModal] = useState<{
    id: number;
    totalDeposit: number;
  } | null>(null);

  const handleResolve = (rentalId: number) => {
    const rental = rentals.find((r) => Number(r.rental_id) === rentalId);
    if (!rental) return;
    setResolveModal({
      id: rentalId,
      totalDeposit: parseFloat(formatXlm(rental.deposit_amount)),
    });
  };

  const submitResolve = async (ownerAmount: number, renterAmount: number) => {
    if (!publicKey || !resolveModal) return;
    setProcessingId(resolveModal.id);
    setError(null);
    try {
      const ownerScaled = toStroops(ownerAmount);
      const renterScaled = toStroops(renterAmount);
      await contractService.resolveDispute(
        publicKey,
        resolveModal.id,
        ownerScaled,
        renterScaled
      );
      setResolveModal(null);
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to resolve dispute.");
    } finally {
      setProcessingId(null);
    }
  };

  if (!isConnected) {
    return (
      <PageShell>
        <EmptyState
          icon={ShieldAlert}
          title="Connect admin wallet"
          description="Connect the admin Freighter wallet to resolve disputes."
        />
      </PageShell>
    );
  }

  if (!isAdmin) {
    return (
      <PageShell>
        <EmptyState
          icon={ShieldAlert}
          title="Access denied"
          description="This page is only available to the contract admin."
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Panel</h1>
        <p className="text-muted text-sm mt-1 font-mono">{truncatedAddress}</p>
      </div>

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-400" />
            Open Disputes
          </h2>
          <button
            onClick={() => refresh()}
            className="text-xs text-muted hover:text-white transition-colors"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <LoadingState message="Loading disputes..." />
        ) : rentals.length === 0 ? (
          <EmptyState
            icon={Scale}
            title="No open disputes"
            description="Disputed rentals will appear here for admin resolution."
          />
        ) : (
          <div className="space-y-4">
            {rentals.map((rental) => (
              <AdminDisputeCard
                key={String(rental.rental_id)}
                rental={rental}
                carName={getCarNameForRental(rental)}
                isProcessing={processingId === Number(rental.rental_id)}
                onResolve={handleResolve}
              />
            ))}
          </div>
        )}
      </section>

      {resolveModal && (
        <ResolveDisputeModal
          open
          rentalId={resolveModal.id}
          totalDeposit={resolveModal.totalDeposit}
          onClose={() => setResolveModal(null)}
          onSubmit={submitResolve}
          isSubmitting={processingId === resolveModal.id}
        />
      )}
    </PageShell>
  );
}
