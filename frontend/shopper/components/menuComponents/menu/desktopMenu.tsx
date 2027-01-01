'use client';

import Link from 'next/link';
import { ShoppingCart, Search } from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
}

interface DesktopMenuProps {
  navLinks: NavItem[];
  itemCount: number;
  isAuthenticated: boolean;
  onOpenCart: () => void;
}

export function DesktopMenu({
  navLinks,
  itemCount,
  isAuthenticated,
  onOpenCart,
}: DesktopMenuProps) {
  return (
    <div className="relative flex h-12 items-center justify-between px-6 font-[var(--trendZFont)]">
      {/* Logo */}
      <Link href="/" className="text-base font-semibold text-black">
        TrendZone
      </Link>

      {/* Navigation */}
      <nav>
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-slim mx-4 inline-block text-[var(--trendZRegFont)] font-semibold text-[var(--trendZLightBlackClr)] no-underline hover:text-[#495057]"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-4 rounded-[2rem]">
          <button
            type="button"
            aria-label="Search"
            className="m-0 cursor-pointer border-none bg-transparent p-0"
          >
            <Search className="text-black" size={18} />
          </button>

          <button
            type="button"
            aria-label="Open cart"
            onClick={onOpenCart}
            className="relative cursor-pointer border-none bg-transparent p-0"
          >
            <ShoppingCart className="text-black" size={18} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-5 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        <Link
          href={isAuthenticated ? '/profile' : '/login'}
          className="cursor-pointer rounded-lg bg-trendz-sky-blue p-3 text-trendz-reg-font-size text-black"
        >
          {isAuthenticated ? 'Profile' : 'Sign In'}
        </Link>
      </div>
    </div>
  );
}