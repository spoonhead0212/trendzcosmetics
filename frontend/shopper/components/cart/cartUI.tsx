'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import { useCart } from '@/Hook/tanstackHook/useCart';
import { useCartModal } from '../provider/cartContext';
import Link from 'next/link';


export function CartSlideOver() {
     const { isOpen, closeCart } = useCartModal();
     
  const {
    cart,
    numOfCartItems,
    isLoading,
    removeItem,
    isAdding,
    isRemoving,
    plusItem,
    minusItem
  } = useCart();

  const URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-unbounded text-slate-900">
          {/* 1. Backdrop comes first with blur animation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            // onClick={() => router.back()}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* 2. Cart Drawer Container sliding in from the right */}
          <div
           className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold uppercase tracking-tight">My Cart</h2>
                  <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {numOfCartItems}
                  </span>
                </div>
                <button
                  onClick={closeCart}
                  className="p-1 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 divide-y divide-slate-100">
                {isLoading ? (
                  <div className="py-20 text-center text-xs tracking-wider uppercase text-slate-400">
                    Loading Cart...
                  </div>
                ) : !cart?.cartItems || cart.cartItems.length === 0 ? (
                  <div className="py-20 text-center text-xs tracking-wider uppercase text-slate-400">
                    Your cart is empty.
                  </div>
                ) : (
                  cart.cartItems.map((item, index) => {
                    // Handling populated product fields vs raw ID safely
                    const productObj = typeof item.product === 'object' ? item.product : null;
                    const productName = productObj?.productName || productObj?.productName || 'Product Item';
                    const productImage = productObj?.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80';
                    const productId = productObj?._id || (typeof item.product === 'string' ? item.product : '');

                    return (
                      <div key={item._id || index} className="pt-4 first:pt-0 flex items-center gap-4">
                        {/* Product Thumbnail */}
                        <div className="relative w-16 h-16 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                          <Image
                          src={`${URL}${productImage}`}
                            alt={productName}
                            fill
                            className="object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold truncate text-slate-800">
                            {productName}
                          </h4>
                          <p className="text-[8px] text-slate-400 tracking-wider uppercase mt-0.5">
                            Physical Product
                          </p>
                          <div className="text-xs font-bold text-slate-900 mt-1">
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>

                        {/* Quantity controls & Delete */}
                        <div className="flex flex-col items-end justify-between h-16">
                          <button
                            onClick={(e) => {
                              removeItem(productId),
                              e.stopPropagation()
                            }}
                            disabled={isRemoving}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="flex items-center border border-slate-200 rounded px-1.5 py-0.5 bg-slate-50">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                if (item.quantity > 1) {
                                  minusItem(productId)
                                }
                              }}
                              className="text-slate-500 hover:text-black p-0.5"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation(),
                                plusItem(productId)
                              }}
                              disabled={isAdding}
                              className="text-slate-500 hover:text-black p-0.5"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer / Subtotal & Checkout */}
              <div className="border-t border-slate-100 p-6 bg-slate-50/50 space-y-4">
                <div className="flex items-center justify-between text-xs tracking-wider uppercase">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-bold text-slate-900 text-sm">
                    ${cart?.totalCartPrice?.toFixed(2) ?? '0.00'}
                  </span>
                </div>

                <Link
                  href='/checkout'
                  className={`w-full p-4 bg-stone-900 text-white text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-black transition-colors rounded-none shadow-lg text-center cursor-pointer ${!numOfCartItems ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Proceed to checkout
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}