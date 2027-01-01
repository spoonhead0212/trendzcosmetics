'use client';
import { useState, useEffect } from 'react';
import { useUser } from '@/Hook/tanstackHook/consume';
import { useCart } from '@/Hook/tanstackHook/useCart';
import { useCartModal } from '@/components/provider/cartContext';
import { DesktopMenu } from './desktopMenu';
import { MobileMenu } from './mobileMenu';

function CosmeticsMenu() {
  const { data: user } = useUser();
  const { numOfCartItems } = useCart();
  const { openCart } = useCartModal();

  const [isDesktopOrLaptop, setIsDesktopOrLaptop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1224px)');

    const updateScreen = () => {
      setIsDesktopOrLaptop(mediaQuery.matches);
    };

    updateScreen();

    mediaQuery.addEventListener('change', updateScreen);

    return () => {
      mediaQuery.removeEventListener('change', updateScreen);
    };
  }, []);

  const itemCount = numOfCartItems ?? 0;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    ...(user?.role === 'admin'
      ? [{ href: '/dashboard', label: 'Dashboard' }]
      : []),
  ];

  return isDesktopOrLaptop ? (
    <DesktopMenu
      navLinks={navLinks}
      itemCount={itemCount}
      isAuthenticated={Boolean(user)}
      onOpenCart={openCart}
    />
  ) : (
    <MobileMenu
      navLinks={navLinks}
      itemCount={itemCount}
      isAuthenticated={Boolean(user)}
      onOpenCart={openCart}
    />
  );
}

export default CosmeticsMenu;