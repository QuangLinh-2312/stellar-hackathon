const STORAGE_KEY = "stellardrive_rental_cars";

type RentalCarMap = Record<string, number>;

function readMap(): RentalCarMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as RentalCarMap;
  } catch {
    return {};
  }
}

function writeMap(map: RentalCarMap) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function saveRentalCarId(rentalId: number, carId: number) {
  const map = readMap();
  map[String(rentalId)] = carId;
  writeMap(map);
}

export function getStoredCarId(rentalId: number | bigint): number | null {
  const map = readMap();
  const id = map[String(rentalId)];
  return id ?? null;
}

export function resolveCarId(rental: {
  rental_id: number | bigint;
  car_id?: number | bigint;
}): number | null {
  if (rental.car_id !== undefined && Number(rental.car_id) > 0) {
    return Number(rental.car_id);
  }
  return getStoredCarId(rental.rental_id);
}
