'use client';

import Image from 'next/image';
import { Star } from 'lucide-react';
import { useGetAProduct } from '@/Hook/tanstackHook/consume';
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from 'next/navigation';
import { useCart } from '@/Hook/tanstackHook/useCart';
import { useCartModal } from '@/components/provider/cartContext';
import { RelatedProducts } from './relatedItem';

export const ProductDetailView = ({id}: {id: string}) => {

  const {data: product, isLoading, error} = useGetAProduct(id)
  const router = useRouter()
  const { openCart } = useCartModal();
  const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const {
    addToCart,
  } = useCart();

  const call = () => {
    openCart()
    if (!product?._id) return;
    addToCart(
      {
        productId: product._id,
        quantity: 1,
      },
      // {
      //   onSuccess: () => {
      //     router.push('/shop/cart');
      //   },
      // }
    );
  };



  if (isLoading) return <Spinner />
  if (error) return <p>Error loading product</p>

  return (
    <div className="min-h-screen w-full text-white flex items-center justify-center flex-col p-0 sm:p-6 font-unbounded">
      {/* Split Layout Card Container */}
      <div className="w-full max-w-6xl min-h-[80vh] grid grid-cols-1 lg:grid-cols-2 bg-[#0F140A] border shadow-2xl relative overflow-hidden">
        
        {/* Top bar controls for mobile / desktop close */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center px-4 py-2 text-[10px] tracking-widest uppercase text-stone-400">
          <span className="font-bold text-[#CCFF00]">HOT</span>
          <button
            onClick={() => router.back()}
            className="hover:opacity-50 underline-offset-4 hover:underline text-right hover:shimmer-color-slate-400 transition-colors uppercase font-bold tracking-wider cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        {/* Left Column: Product Image Canvas */}
        <div className="relative w-full h-[50vh] lg:h-auto bg-[#EBEBEB] flex items-center justify-center p-12 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="relative w-full h-full max-w-md aspect-square flex items-center justify-center">
            {product?.image && (
              <Image
              src={product.image}
              width={500}
              height={500}
              loading="lazy"
              alt={`${product.productName}'s profile picture`}
              fill
              className="object-cover object-center"
              priority

              />
            )}
          </div>
          {/* Metadata overlay on image corner */}
          <div className="absolute bottom-6 left-6 text-[10px] text-stone-500 font-mono tracking-widest uppercase">
            CATEGORY: {product?.category}
          </div>
        </div>

        {/* Right Column: Product Details & Actions */}
        <div className="flex flex-col justify-between p-6 sm:p-12 lg:p-16 space-y-8 bg-white text-slate-900">
          
          {/* Top Spacing / Subheader info */}
          <div className="flex justify-between items-center text-[10px] tracking-widest uppercase text-stone-400 pt-4">
            <span>RELEASED</span>
            <span className="font-mono">{new Date(product?.createdAt ?? 'Loading').toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}</span>
          </div>

          {/* Main Title & Category Information */}
          <div className="space-y-4 my-auto">
            <h1 className="text-xl sm:text-3xl font-bold uppercase tracking-tight text-slate-900 leading-tight">
              {product?.productName}
            </h1>

            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-900 font-mono">
                ${product?.price?.toFixed(2) ?? '0.00'}
              </span>

              {product?.ratingAverage !== undefined && (
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 border border-amber-200 rounded-md">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span className="text-[10px] font-bold text-amber-700">
                    {product.ratingQuantity?.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 border-t border-slate-200">
            <button
            onClick={call}
              className="w-full py-4 bg-black text-white text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-colors text-center rounded-md"
            >
              ADD TO CART
            </button>
          </div>

          {/* Footer Info */}
          <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-slim uppercase tracking-widest text-stone-400">
            <span>SECURE CHECKOUT</span>
            <span>EDITION 2026</span>
          </div>

        </div>
      </div>
      <RelatedProducts productId={id}/>
    </div>
  );
};