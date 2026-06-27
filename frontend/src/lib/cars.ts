import { mockCars, Car } from "@/data/cars";
import { resolveCarId } from "@/services/rentalMetadata";
import type { RentalAgreement } from "@/services/contractService";

export function getCarForRental(rental: RentalAgreement): Car {
  const carId = resolveCarId(rental);
  if (carId) {
    const car = mockCars.find((c) => c.id === carId);
    if (car) return car;
  }
  const byOwner = mockCars.find((c) => c.ownerAddress === rental.owner);
  return byOwner ?? mockCars[0];
}

export function getCarNameForRental(rental: RentalAgreement): string {
  return getCarForRental(rental).name;
}
