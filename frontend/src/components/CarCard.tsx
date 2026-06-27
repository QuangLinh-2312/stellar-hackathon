"use client";

import { Car } from "@/data/cars";
import { CAR_GRADIENTS } from "@/lib/utils";
import ActionIcon from "@/components/ui/ActionIcon";
import {
  Car as CarIcon,
  MapPin,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

interface CarCardProps {
  car: Car;
  onRent?: (car: Car) => void;
  isLoading?: boolean;
}

export default function CarCard({ car, onRent, isLoading = false }: CarCardProps) {
  const gradient = CAR_GRADIENTS[(car.id - 1) % CAR_GRADIENTS.length];
  const unavailable = car.status !== "available";
  const busy = isLoading;

  const label = busy
    ? "Processing..."
    : unavailable
      ? "Unavailable"
      : "Rent Now";

  return (
    <article className="card overflow-hidden flex flex-col hover:border-primary/30 transition-colors">
      <div
        className={`relative h-40 bg-gradient-to-br ${gradient} flex items-center justify-center`}
      >
        <CarIcon className="w-16 h-16 text-white/20" />
        <span className="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-md bg-black/40 backdrop-blur-sm">
          {car.fuelType}
        </span>
        {unavailable && (
          <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase px-2 py-1 rounded-md bg-black/50 text-gray-300">
            {car.status}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 gap-4">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold truncate">{car.name}</h3>
            <p className="text-muted text-sm flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{car.location}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-primary-light font-bold text-lg">${car.dailyRate}</p>
            <p className="text-muted text-xs">/day</p>
          </div>
        </div>

        <div className="flex gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {car.seats} seats
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            {car.transmission}
          </span>
          <span>{car.year}</span>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)] mt-auto">
          <div>
            <p className="text-[10px] text-muted uppercase tracking-wider font-semibold">
              Deposit
            </p>
            <p className="font-mono text-accent font-semibold">{car.depositXlm} XLM</p>
          </div>

          <button
            type="button"
            onClick={() => onRent?.(car)}
            disabled={busy || unavailable}
            aria-busy={busy}
            className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-2 shrink-0 min-w-[7.5rem] justify-center"
          >
            <ActionIcon loading={busy} icon={ShieldCheck} />
            <span>{label}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
