"use client";

import { useMemo, useState } from "react";
import PageShell from "@/components/PageShell";
import CarCard from "@/components/CarCard";
import Alert from "@/components/ui/Alert";
import { mockCars, Car } from "@/data/cars";
import { useWallet } from "@/context/WalletContext";
import { contractService } from "@/services/contractService";
import { saveRentalCarId } from "@/services/rentalMetadata";
import { isValidStellarAddress } from "@/lib/stellarAddress";
import { toStroops } from "@/lib/utils";
import { Shield, Lock, ArrowRightLeft, Scale } from "lucide-react";

type SortOption = "price-asc" | "price-desc" | "deposit-asc";

const steps = [
  { icon: Shield, title: "Choose a car", desc: "Browse available vehicles and see the required deposit." },
  { icon: Lock, title: "Lock deposit", desc: "Connect Freighter and lock XLM in the escrow contract." },
  { icon: ArrowRightLeft, title: "Return & settle", desc: "Owner confirms return — deposit is refunded automatically." },
  { icon: Scale, title: "Dispute if needed", desc: "Damage claims are handled transparently on-chain." },
];

export default function Home() {
  const { isConnected, connect, publicKey } = useWallet();
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOption>("price-asc");
  const [showAll, setShowAll] = useState(false);

  const cars = useMemo(() => {
    const list = showAll ? [...mockCars] : mockCars.filter((c) => c.status === "available");
    list.sort((a, b) => {
      if (sort === "price-asc") return a.dailyRate - b.dailyRate;
      if (sort === "price-desc") return b.dailyRate - a.dailyRate;
      return a.depositXlm - b.depositXlm;
    });
    return list;
  }, [sort, showAll]);

  const handleRent = async (car: Car) => {
    if (!isConnected) {
      await connect();
      return;
    }
    if (!publicKey) return;

    if (!isValidStellarAddress(car.ownerAddress)) {
      setError("Invalid owner wallet address for this car. Please contact support.");
      return;
    }

    if (car.ownerAddress === publicKey) {
      setError("You cannot rent your own car. Use a different Freighter account as renter.");
      return;
    }

    setLoadingId(car.id);
    setError(null);
    setSuccess(null);

    try {
      const depositBigInt = toStroops(car.depositXlm);
      const { hash, returnValue } = await contractService.createRental(
        publicKey,
        car.ownerAddress,
        car.id,
        depositBigInt
      );

      const rentalId = returnValue !== undefined ? Number(returnValue) : null;
      if (rentalId) {
        saveRentalCarId(rentalId, car.id);
      }

      setSuccess(
        `Rented ${car.name} successfully!${rentalId ? ` Rental #${rentalId}.` : ""} Tx: ${hash.slice(0, 10)}...`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create rental.";
      setError(msg);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <PageShell>
      <section className="text-center mb-12 sm:mb-16">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary-light bg-primary/10 px-3 py-1 rounded-full mb-4">
          Stellar Testnet · 0% fees
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 text-balance">
          Rent cars with{" "}
          <span className="text-primary-light">secure escrow</span>
        </h1>
        <p className="text-muted max-w-xl mx-auto text-base sm:text-lg leading-relaxed">
          Your XLM deposit is locked in a Soroban smart contract and released
          only when the rental is completed or settled fairly.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-4">
          How it works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((step, i) => (
            <div key={step.title} className="card p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-primary-light">{i + 1}</span>
                <step.icon className="w-4 h-4 text-accent" />
              </div>
              <h3 className="font-semibold text-sm">{step.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {(error || success) && (
        <div className="mb-6 space-y-3">
          {error && (
            <Alert type="error" message={error} onDismiss={() => setError(null)} />
          )}
          {success && (
            <Alert type="success" message={success} onDismiss={() => setSuccess(null)} />
          )}
        </div>
      )}

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold">
            {showAll ? "All Vehicles" : "Available Vehicles"}
            <span className="text-muted font-normal text-sm ml-2">({cars.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="text-sm px-3 py-2 rounded-lg bg-white/5 border border-[var(--color-border)] focus:outline-none focus:border-primary/50"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="deposit-asc">Deposit: Low to High</option>
            </select>
            <button
              onClick={() => setShowAll(!showAll)}
              className="btn-secondary text-sm px-3 py-2"
            >
              {showAll ? "Available only" : "Show all"}
            </button>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="card p-10 text-center text-muted">
            No vehicles match your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onRent={handleRent}
                isLoading={loadingId === car.id}
              />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
