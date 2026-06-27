"use client";

import { Car } from "@/data/cars";
import { Car as CarIcon, MapPin, ShieldCheck, Users, Zap } from "lucide-react";
import Image from "next/image";

interface CarCardProps {
  car: Car;
  onRent?: (car: Car) => void;
}

export default function CarCard({ car, onRent }: CarCardProps) {
  return (
    <div className="glassmorphism rounded-3xl overflow-hidden group hover:border-primary/50 transition-all">
      <div className="relative h-48 w-full bg-gray-900 overflow-hidden">
        {/* Placeholder for images since generate_image isn't used here for every card yet */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
        <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/40 backdrop-blur-md border border-white/10">
          {car.fuelType}
        </div>
        <div className="flex items-center justify-center h-full text-gray-600">
          <CarIcon size={48} />
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
              {car.name}
            </h3>
            <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3" /> {car.location}
            </p>
          </div>
          <div className="text-right">
            <span className="text-primary font-bold text-xl">${car.dailyRate}</span>
            <span className="text-gray-500 text-xs">/day</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Users className="w-4 h-4 text-gray-500" />
            {car.seats} Seats
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Zap className="w-4 h-4 text-gray-500" />
            {car.transmission}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
              Deposit
            </span>
            <span className="font-mono text-accent">{car.depositUsdc} USDC</span>
          </div>
          
          <button
            onClick={() => onRent?.(car)}
            className="px-6 py-2.5 rounded-2xl stellar-gradient text-sm font-bold glow-hover flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Rent Now
          </button>
        </div>
      </div>
    </div>
  );
}
