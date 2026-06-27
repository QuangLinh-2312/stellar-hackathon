"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { Car as CarIcon, LayoutDashboard, Settings, User } from "lucide-react";
import WalletButton from "@/components/WalletButton";

export default function Header() {
  const pathname = usePathname();
  const { isConnected } = useWallet();

  const navItems = [
    { name: "Explore", href: "/", icon: CarIcon },
    ...(isConnected
      ? [
          { name: "Owner", href: "/owner", icon: LayoutDashboard },
          { name: "Renter", href: "/renter", icon: User },
        ]
      : []),
  ];

  return (
    <header className="glassmorphism sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-10 h-10 stellar-gradient rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <CarIcon className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          StellarDrive
        </span>
      </Link>

      <nav className="hidden md:flex items-center gap-8">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive ? "text-primary" : "text-gray-400"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-4">
        <WalletButton />
      </div>
    </header>
  );
}
