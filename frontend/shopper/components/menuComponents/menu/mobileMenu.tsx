'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search, ShoppingCart } from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
}

interface MobileMenuProps {
  navLinks: NavItem[];
  itemCount: number;
  isAuthenticated: boolean;
  onOpenCart: () => void;
}

export function MobileMenu({
  navLinks,
  itemCount,
  isAuthenticated,
  onOpenCart,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Lock background page scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  return (
    <div
      className={`font-[var(--trendZFont)] ${
        isOpen ? 'fixed inset-0 z-50 flex flex-col bg-white' : 'relative'
      }`}
    >
      {/* First div: Logo and menu toggle separated with flex */}
      <div className="flex h-12 shrink-0 items-center justify-between bg-white px-6">
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="text-base font-semibold text-black"
        >
          TrendZone
        </Link>

        <div className="flex items-center gap-4">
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
            onClick={() => {
              setIsOpen(false);
              onOpenCart();
            }}
            className="relative cursor-pointer border-none bg-transparent p-0"
          >
            <ShoppingCart className="text-black" size={18} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className="m-0 cursor-pointer border-none bg-transparent p-0 text-black"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Second div: Full-screen link container with internal scroll & hidden scrollbar */}
      {isOpen && (
        <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <nav className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-xl font-semibold text-[var(--trendZLightBlackClr)] no-underline hover:text-[#495057]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <Link
              href={isAuthenticated ? '/profile' : '/login'}
              onClick={() => setIsOpen(false)}
              className="block w-full rounded-lg bg-trendz-sky-blue p-3 text-center text-trendz-reg-font-size text-black"
            >
              {isAuthenticated ? 'Profile' : 'Sign In'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}