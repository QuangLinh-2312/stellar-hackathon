export interface Car {
  id: number;
  name: string;
  image: string;
  year: number;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuelType: "Gasoline" | "Electric" | "Hybrid";
  depositUsdc: number;
  dailyRate: number;
  ownerAddress: string;
  status: "available" | "rented" | "maintenance";
  location: string;
}

export const mockCars: Car[] = [
  {
    id: 1,
    name: "Toyota Camry",
    image: "/cars/camry.jpg",
    year: 2024,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Hybrid",
    depositUsdc: 100,
    dailyRate: 45,
    ownerAddress: "GAXK3JR4MQUFWL7YMBQXJD7VFZQXMTLKQ4X6PZFWMQFXL2YF2Q7",
    status: "available",
    location: "Hà Nội",
  },
  {
    id: 2,
    name: "Honda Civic",
    image: "/cars/civic.jpg",
    year: 2023,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Gasoline",
    depositUsdc: 80,
    dailyRate: 38,
    ownerAddress: "GBXR4JKLMNOP6ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDE",
    status: "available",
    location: "TP. Hồ Chí Minh",
  },
  {
    id: 3,
    name: "VinFast VF8",
    image: "/cars/vf8.jpg",
    year: 2024,
    seats: 7,
    transmission: "Automatic",
    fuelType: "Electric",
    depositUsdc: 120,
    dailyRate: 55,
    ownerAddress: "GCDE4REQUFWL7YMBQXJD7FG6QXMTLKQ7V9PZFWMQFXL2YF2Q7AB",
    status: "rented",
    location: "Đà Nẵng",
  },
  {
    id: 4,
    name: "Mazda CX-5",
    image: "/cars/cx5.jpg",
    year: 2023,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Gasoline",
    depositUsdc: 90,
    dailyRate: 42,
    ownerAddress: "GAXK3JR4MQUFWL7YMBQXJD7VFZQXMTLKQ4X6PZFWMQFXL2YF2Q7",
    status: "available",
    location: "Hà Nội",
  },
  {
    id: 5,
    name: "Hyundai Tucson",
    image: "/cars/tucson.jpg",
    year: 2022,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Gasoline",
    depositUsdc: 75,
    dailyRate: 35,
    ownerAddress: "GFGH5TREWL7YNBQXJD7VFZQXMTLKQ4X6PZFWMQFXL2YF2Q7KLMN",
    status: "available",
    location: "Cần Thơ",
  },
  {
    id: 6,
    name: "Kia Seltos",
    image: "/cars/seltos.jpg",
    year: 2024,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Gasoline",
    depositUsdc: 70,
    dailyRate: 32,
    ownerAddress: "GBXR4JKLMNOP6ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDE",
    status: "maintenance",
    location: "Hải Phòng",
  },
];

export interface MockRental {
  id: number;
  carId: number;
  carName: string;
  renter: string;
  owner: string;
  depositUsdc: number;
  damageUsdc: number;
  status:
    | "Active"
    | "Completed"
    | "DamageClaimed"
    | "DamageAccepted"
    | "Disputed"
    | "Resolved";
  createdAt: string;
  txHash?: string;
}

export const mockRentals: MockRental[] = [
  {
    id: 1,
    carId: 3,
    carName: "VinFast VF8",
    renter: "GRENTER1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    owner: "GCDE4REQUFWL7YMBQXJD7FG6QXMTLKQ7V9PZFWMQFXL2YF2Q7AB",
    depositUsdc: 120,
    damageUsdc: 0,
    status: "Active",
    createdAt: "2026-06-20",
    txHash: "abc123",
  },
  {
    id: 2,
    carId: 1,
    carName: "Toyota Camry",
    renter: "GRENTER2BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    owner: "GAXK3JR4MQUFWL7YMBQXJD7VFZQXMTLKQ4X6PZFWMQFXL2YF2Q7",
    depositUsdc: 100,
    damageUsdc: 25,
    status: "DamageClaimed",
    createdAt: "2026-06-18",
  },
];
