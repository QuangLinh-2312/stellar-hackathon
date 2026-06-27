"use client";

import { useState } from "react";
import Header from "@/components/Header";
import CarCard from "@/components/CarCard";
import { mockCars, Car } from "@/data/cars";
import { useWallet } from "@/context/WalletContext";
import { AlertCircle, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import * as ContractService from "@/services/contract";

export default function Home() {
  const { isConnected, connect, publicKey } = useWallet();
  const [loading, setLoading] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRent = async (car: Car) => {
    if (!isConnected) {
      connect();
      return;
    }

    if (!publicKey) return;

    setLoading(car.name);
    setError(null);
    setSuccess(null);

    try {
      // In this version, we use the ownerAddress from mock data
      // For a real app, this would be tied to the contract list
      const depositBigInt = BigInt(car.depositUsdc) * BigInt(10 ** 7); // Soroban decimals usually 7
      
      const txHash = await ContractService.createRental(
        publicKey,
        car.ownerAddress,
        depositBigInt
      );
      
      setSuccess(`Successfully rented ${car.name}! Hash: ${txHash.slice(0, 8)}...`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create rental. check your balance.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        {/* Hero Section */}
        <section className="mb-16 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest animate-pulse">
            <Sparkles className="w-3 h-3" />
            Hackaton Special: 0% Platform Fees
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Drive the Future with <br />
            <span className="text-primary italic">Stellar</span> Security
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            The world's first decentralized car rental escrow. Your deposits are
            safely locked in smart contracts, automatically released upon
            successful return.
          </p>
        </section>

        {/* Notifications */}
        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-8 p-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {/* Car Listing */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ShieldCheck className="text-accent w-6 h-6" />
              Available Vehicles
            </h2>
            <div className="flex gap-2">
              <span className="text-xs text-gray-500 px-3 py-1 rounded-full border border-white/5">
                Sort by Price
              </span>
              <span className="text-xs text-gray-500 px-3 py-1 rounded-full border border-white/5">
                Filter
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onRent={handleRent}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
