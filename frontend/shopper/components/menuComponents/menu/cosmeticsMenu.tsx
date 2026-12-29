'use client'
import Link from 'next/link'
import style from './cosmeticsMenu.module.css'
import { useUser } from '@/Hook/tanstackHook/consume'
import { ShoppingCart, Search } from 'lucide-react';
import { useCart } from '@/Hook/tanstackHook/useCart'
import { useCartModal } from '@/components/provider/cartContext';

function CosmeticsMenu() {
  const { data: user} = useUser();
  const { numOfCartItems } = useCart();
  const { openCart } = useCartModal();
  
  const itemCount = numOfCartItems ?? 0;

  return (
      <div className={`${style.fullFlex} ${style.menuWrap}`}>
        <p className={style.logo}>TrendZone</p>
        <nav className={style.navigation}>
          <Link href="/">Home</Link>
          {/* <Link href="/new-arrival">New Arrivals</Link> */}
          <Link href="/shop">Shop</Link>
          {user?.role === 'admin' && <Link href="/dashboard">Dashboard</Link>}
          {/* <Link href="/contact">Contact</Link> */}
          {/* <Link href="/about">About Us</Link> */}
        </nav>
        <div className={style.pro}>
          <div className={style.cartNsearch}>
            <button
            className={style.seachBtn}
            >
              <Search 
              className="text-black"
              size={18}
              />
            </button>
            <div 
            className={style.alertWrap}
            onClick={openCart}
            >
              <ShoppingCart 
              className="text-black" 
              size={18}
              />
              {itemCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full absolute -top-1.5 -right-5">{itemCount}</span>
              )}
              
            </div>
          </div>
          {
            user ?
            <div className={style.userStatus}>
              <Link href='/profile' className='text-trendz-reg-font-size text-black p-3 bg-trendz-sky-blue rounded-lg cursor-pointer'>
                Profile
              </Link>
            </div>
            :
            <Link 
              className='text-trendz-reg-font-size text-black p-3 bg-trendz-sky-blue rounded-lg cursor-pointer'
              href='/login'>
              Sign In
            </Link>
          }
        </div>
        
      </div>
  )
}

export default CosmeticsMenu
