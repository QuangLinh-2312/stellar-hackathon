import { useEffect, useState } from "react";
import { contractService } from "@/services/ContractService";
import { mockCars } from "@/data/cars";

import Header from "@/components/Header";
import { useWallet } from "@/context/WalletContext";
import { mockRentals } from "@/data/cars";
import { 
  AlertCircle, 
  CheckCircle, 
  CircleDollarSign, 
  History, 
  Plus, 
  ShieldAlert, 
  Wrench 
} from "lucide-react";
import Link from "next/link";

export default function OwnerDashboard() {
  const { isConnected, truncatedAddress, publicKey } = useWallet();
  const [rentals, setRentals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!publicKey) return;
      setIsLoading(true);
      try {
        const allRentals = await contractService.fetchAllRentals();
        // Filter where user is the owner
        const myCarRentals = allRentals.filter((r: any) => r.owner === publicKey);
        setRentals(myCarRentals);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    if (isConnected) load();
  }, [isConnected, publicKey]);

  const handleComplete = async (rentalId: number) => {
    if (!publicKey) return;
    setIsProcessing(`complete-${rentalId}`);
    try {
      await contractService.completeRental(publicKey, rentalId);
      const allRentals = await contractService.fetchAllRentals();
      setRentals(allRentals.filter((r: any) => r.owner === publicKey));
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setIsProcessing(null);
    }
  };

  const handleClaimDamage = async (rentalId: number) => {
    if (!publicKey) return;
    const amount = prompt("Enter damage amount (USDC):");
    if (!amount) return;
    
    setIsProcessing(`claim-${rentalId}`);
    try {
      await contractService.claimDamage(publicKey, rentalId, Number(amount));
      const allRentals = await contractService.fetchAllRentals();
      setRentals(allRentals.filter((r: any) => r.owner === publicKey));
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setIsProcessing(null);
    }
  };

  if (!isConnected) {
    return (
      <div className="flex-1 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4">
            <ShieldAlert className="w-16 h-16 text-gray-700 mx-auto" />
            <h1 className="text-2xl font-bold">Please Connect Wallet</h1>
            <p className="text-gray-400">
              Connect your wallet to manage your vehicles and confirm rental returns.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tight">Owner Dashboard</h1>
            <p className="text-gray-400 mt-2 font-mono text-sm">Host: {truncatedAddress}</p>
          </div>
          <div className="flex gap-4">
            <button className="px-6 py-3 rounded-2xl stellar-gradient text-sm font-bold glow-hover flex items-center gap-2">
              <Plus className="w-4 h-4" /> List New Car
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: "Active Rentals", value: "2", icon: CircleDollarSign, color: "text-green-400" },
            { label: "Total Earnings", value: "450 USDC", icon: CircleDollarSign, color: "text-primary" },
            { label: "Fleet Health", value: "98%", icon: CheckCircle, color: "text-accent" },
          ].map((stat, i) => ( stat &&
            <div key={i} className="glassmorphism p-6 rounded-3xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold">{stat.label}</p>
                <p className="text-2xl font-black">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-8">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="text-primary w-5 h-5" />
            Ongoing Transactions
          </h2>

          <div className="grid grid-cols-1 gap-6">
            {isLoading ? (
              <div className="p-12 glassmorphism rounded-3xl text-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-400">Loading rentals from Stellar...</p>
              </div>
            ) : rentals.length === 0 ? (
              <div className="p-12 glassmorphism rounded-3xl text-center text-gray-500">
                You don't have any active rentals for your cars.
              </div>
            ) : (
              rentals.map((rental) => {
                const car = mockCars.find(c => c.id === Number(rental.rental_id)) || mockCars[0];
                const status = typeof rental.status === 'object' ? Object.keys(rental.status)[0] : rental.status;

                return (
                <div key={rental.rental_id.toString()} className="glassmorphism rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold">{car.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {status}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-gray-400 text-sm">Renter: <span className="font-mono text-gray-300">{rental.renter}</span></p>
                      <p className="text-gray-500 text-xs italic">Rental ID: #{rental.rental_id.toString()} • Deposit: {rental.deposit_amount.toString()} USDC</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    {status === 'Active' && (
                      <>
                        <button 
                          disabled={!!isProcessing}
                          onClick={() => handleComplete(Number(rental.rental_id))}
                          className="flex-1 px-6 py-3 rounded-2xl bg-green-500/80 hover:bg-green-500 text-white text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <CheckCircle className="w-4 h-4" /> 
                          {isProcessing === `complete-${rental.rental_id}` ? 'Processing...' : 'Confirm Return'}
                        </button>
                        <button 
                          disabled={!!isProcessing}
                          onClick={() => handleClaimDamage(Number(rental.rental_id))}
                          className="flex-1 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <Wrench className="w-4 h-4" /> 
                          {isProcessing === `claim-${rental.rental_id}` ? 'Processing...' : 'Report Damage'}
                        </button>
                      </>
                    )}
                    {status === 'DamageClaimed' && (
                      <div className="flex items-center gap-3 bg-orange-500/10 border border-orange-500/20 px-4 py-3 rounded-2xl">
                        <AlertCircle className="w-5 h-5 text-orange-400" />
                        <div>
                          <p className="text-xs text-orange-400 font-bold uppercase">Awaiting Response</p>
                          <p className="text-sm text-gray-300">You claimed {rental.damage_amount.toString()} USDC</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
