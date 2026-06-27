"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Car, LayoutDashboard, Menu, Scale, User, X } from "lucide-react";
import WalletButton from "@/components/WalletButton";
import { useWallet } from "@/context/WalletContext";

export default function Header() {
  const pathname = usePathname();
  const { isAdmin } = useWallet();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: "Explore", href: "/", icon: Car },
    { name: "Owner", href: "/owner", icon: LayoutDashboard },
    { name: "Renter", href: "/renter", icon: User },
    ...(isAdmin
      ? [{ name: "Admin", href: "/admin", icon: Scale }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[rgba(10,10,10,0.9)] backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Car className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">StellarDrive</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/15 text-primary-light"
                    : "text-muted hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <WalletButton />
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/5 text-muted"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-[var(--color-border)] px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-primary/15 text-primary-light"
                    : "text-muted hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
