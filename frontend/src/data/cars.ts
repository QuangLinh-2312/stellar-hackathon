export interface Car {
  id: number;
  name: string;
  image: string;
  year: number;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuelType: "Gasoline" | "Electric" | "Hybrid";
  depositXlm: number;
  dailyRate: number;
  ownerAddress: string;
  status: "available" | "rented" | "maintenance";
  location: string;
}

/** Admin / owner demo wallet — dùng Freighter với key này để test Owner Dashboard */
export const DEMO_OWNER_ADDRESS =
  "GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV";

const OWNER_B =
  "GBFNQ4FVCKRSVEH4QLLBTRLMSOUIY23SZRVDBRXG4AXO4XSCQDQZMHMD";
const OWNER_C =
  "GAFJZKIUBZLRQRICK6UFFBXH52TN6MBSLZZDLM24CPGZAEHOAOLMMWNO";

export const mockCars: Car[] = [
  {
    id: 1,
    name: "Toyota Camry",
    image: "/cars/camry.jpg",
    year: 2024,
    seats: 5,
    transmission: "Automatic",
    fuelType: "Hybrid",
    depositXlm: 5,
    dailyRate: 45,
    ownerAddress: DEMO_OWNER_ADDRESS,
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
    depositXlm: 4,
    dailyRate: 38,
    ownerAddress: DEMO_OWNER_ADDRESS,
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
    depositXlm: 6,
    dailyRate: 55,
    ownerAddress: OWNER_B,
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
    depositXlm: 5,
    dailyRate: 42,
    ownerAddress: DEMO_OWNER_ADDRESS,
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
    depositXlm: 4,
    dailyRate: 35,
    ownerAddress: DEMO_OWNER_ADDRESS,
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
    depositXlm: 3,
    dailyRate: 32,
    ownerAddress: OWNER_C,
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
  depositXlm: number;
  damageXlm: number;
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
    renter: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    owner: OWNER_B,
    depositXlm: 6,
    damageXlm: 0,
    status: "Active",
    createdAt: "2026-06-20",
    txHash: "abc123",
  },
  {
    id: 2,
    carId: 1,
    carName: "Toyota Camry",
    renter: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    owner: DEMO_OWNER_ADDRESS,
    depositXlm: 5,
    damageXlm: 1,
    status: "DamageClaimed",
    createdAt: "2026-06-18",
  },
];
