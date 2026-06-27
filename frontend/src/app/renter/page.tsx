import { useEffect, useState, useMemo } from "react";
import { contractService } from "@/services/ContractService";
import { mockCars } from "@/data/cars";

import Header from "@/components/Header";
import { useWallet } from "@/context/WalletContext";
import { mockRentals } from "@/data/cars";
import { 
  AlertTriangle, 
  ArrowLeftRight, 
  CheckCircle, 
  Clock, 
  FileText, 
  Hammer, 
  ShieldAlert 
} from "lucide-react";
import Link from "next/link";

export default function RenterDashboard() {
  const { isConnected, truncatedAddress, publicKey } = useWallet();
  const [rentals, setRentals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!publicKey) return;
      setIsLoading(true);
      try {
        const allRentals = await contractService.fetchAllRentals();
        // Filter where user is the renter
        const myRentals = allRentals.filter((r: any) => r.renter === publicKey);
        setRentals(myRentals);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    if (isConnected) load();
  }, [isConnected, publicKey]);

  const handleAccept = async (rentalId: number) => {
    if (!publicKey) return;
    try {
      await contractService.acceptDamage(publicKey, rentalId);
      // Refresh
      const allRentals = await contractService.fetchAllRentals();
      setRentals(allRentals.filter((r: any) => r.renter === publicKey));
    } catch (e) {
      alert("Error: " + e);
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
              You need to connect your Stellar wallet to view your active rentals and manage deposits.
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
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tight">Renter Dashboard</h1>
            <p className="text-gray-400 mt-2 font-mono text-sm">Account: {truncatedAddress}</p>
          </div>
          <div className="flex gap-4">
            <Link href="/" className="px-6 py-2 rounded-2xl glassmorphism text-sm font-bold hover:bg-white/5 transition-colors">
              Rent Another Car
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
            <Clock className="text-primary w-5 h-5" />
            Active & Pending Rentals
          </h2>

          {isLoading ? (
            <div className="p-12 glassmorphism rounded-3xl text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-400">Loading rentals from Stellar...</p>
            </div>
          ) : rentals.length === 0 ? (
            <div className="p-12 glassmorphism rounded-3xl text-center text-gray-500">
              No rentals found. Explore cars to get started!
            </div>
          ) : (
            rentals.map((rental) => {
              // Find car name from mockCars (in real app, this would be in the contract or metadata)
              // For demo, we match by ID if available, otherwise generic
              const car = mockCars.find(c => c.id === Number(rental.rental_id)) || mockCars[0];
              
              const status = typeof rental.status === 'object' ? Object.keys(rental.status)[0] : rental.status;

              return (
              <div key={rental.rental_id.toString()} className="glassmorphism rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="text-primary w-8 h-8" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold">{car.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      status === 'Active' ? 'bg-green-500/20 text-green-400' : 
                      status === 'DamageClaimed' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {status}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">Rental ID: #{rental.rental_id.toString()} • Deposit: {rental.deposit_amount.toString()} USDC</p>
                  <p className="text-xs font-mono text-gray-500 truncate max-w-xs">Owner: {rental.owner}</p>
                </div>

                <div className="grid grid-cols-2 gap-8 md:px-8 md:border-x border-white/5">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold">Deposit Locked</span>
                    <p className="font-mono text-accent text-lg">{rental.deposit_amount.toString()} USDC</p>
                  </div>
                  {rental.damage_amount > 0 && (
                    <div>
                      <span className="text-[10px] text-red-500 uppercase font-bold">Damage Claim</span>
                      <p className="font-mono text-red-400 text-lg">{rental.damage_amount.toString()} USDC</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  {status === 'DamageClaimed' && (
                    <>
                      <button 
                        onClick={() => handleAccept(Number(rental.rental_id))}
                        className="flex-1 px-6 py-2.5 rounded-2xl bg-primary text-sm font-bold glow-hover flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Accept & Pay
                      </button>
                      <button className="flex-1 px-6 py-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2">
                        <Scale className="w-4 h-4" /> Dispute
                      </button>
                    </>
                  )}
                  {status === 'Active' && (
                    <div className="flex items-center gap-2 text-gray-500 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs">Waiting for car return confirmation</span>
                    </div>
                  )}
                </div>
              </div>
            )})
          )}
        </div>
      </main>
    </div>
  );
}

// Simple Scale icon component since it might not be in the lucide version if it's very old
function Scale(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h18" />
    </svg>
  );
}
