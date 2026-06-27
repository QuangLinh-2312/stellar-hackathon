"use client";

import { useState } from "react";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { RenterRentalCard } from "@/components/RentalCard";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import { useRentals } from "@/hooks/useRentals";
import { getCarNameForRental } from "@/lib/cars";
import { useWallet } from "@/context/WalletContext";
import { contractService } from "@/services/contractService";
import { ShieldAlert, Car } from "lucide-react";

export default function RenterDashboard() {
  const { isConnected, truncatedAddress, publicKey } = useWallet();
  const { rentals, isLoading, error, refresh, setError } = useRentals("renter");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const handleAccept = async (rentalId: number) => {
    if (!publicKey) return;
    setProcessingId(rentalId);
    setError(null);
    try {
      await contractService.acceptDamage(publicKey, rentalId);
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to accept damage claim.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDispute = async (rentalId: number) => {
    if (!publicKey) return;
    if (!confirm("Raise a dispute? An admin will review and decide the final split.")) {
      return;
    }
    setProcessingId(rentalId);
    setError(null);
    try {
      await contractService.raiseDispute(publicKey, rentalId);
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to raise dispute.");
    } finally {
      setProcessingId(null);
    }
  };

  if (!isConnected) {
    return (
      <PageShell>
        <EmptyState
          icon={ShieldAlert}
          title="Connect your wallet"
          description="Connect Freighter wallet to view your active rentals and manage deposits."
          actionLabel="Explore Cars"
          actionHref="/"
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Renter Dashboard</h1>
          <p className="text-muted text-sm mt-1 font-mono">{truncatedAddress}</p>
        </div>
        <Link href="/" className="btn-secondary px-4 py-2.5 text-sm self-start">
          Rent Another Car
        </Link>
      </div>

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">My Rentals</h2>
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
            icon={Car}
            title="No rentals found"
            description="Browse available cars and lock your deposit to start renting."
            actionLabel="Browse Cars"
            actionHref="/"
          />
        ) : (
          <div className="space-y-4">
            {rentals.map((rental) => (
              <RenterRentalCard
                key={String(rental.rental_id)}
                rental={rental}
                carName={getCarNameForRental(rental)}
                isProcessing={processingId === Number(rental.rental_id)}
                onAccept={handleAccept}
                onDispute={handleDispute}
              />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
