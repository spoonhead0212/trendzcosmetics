'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useNewArrivals } from '@/Hook/tanstackHook/consume';
import { Spinner } from '@/components/ui/spinner';
import Image from 'next/image';

const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function NewArrivalSlider() {

  const { data: products, isLoading, error } = useNewArrivals()

  const [currentIndex, setCurrentIndex] = useState(0);

  // Show 4 items on desktop, fewer on mobile/tablet via grid or offset slicing
  // For manual sliding step-by-step:
  const itemsPerPage = 4;
  const size = products?.size ?? 0;
  const maxIndex = Math.max(0, size - itemsPerPage);

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  // Visible items slice based on current index
  const visibleProducts = products?.data.slice(currentIndex, currentIndex + itemsPerPage);

  if (isLoading) return <Spinner />
    if (error) return <p>Error loading product</p>
  

  return (
    <section className="w-full bg-[#F7F7F7] py-16 font-sans">
      {/* Header & Tiny Control Arrows at Top Right */}
      <div className="max-w-7xl mx-auto mb-8 flex items-center justify-between">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-xs tracking-[0.2em] uppercase text-slate-500 font-medium"
        >
          Latest Selection
        </motion.h2>

        {/* Tiny Navigation Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            aria-label="Previous products"
            className="p-1.5 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex >= maxIndex}
            aria-label="Next products"
            className="p-1.5 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Grid Container */}
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full flex gap-6 max-mobile:overflow-x-hidden"
        >
          {visibleProducts?.map((product) => (
            <div key={product._id} className="basis-[25%] h-full flex flex-col group max-mobile:w-full max-mobile:flex-nowrap max-mobile:shrink-0 max-mobile:basis-full">
              {/* Image Box */}
              <div className="relative aspect-3/4 w-full bg-[#EBEBEB] overflow-hidden mb-3">
                <Image
                  // src={`${URL}${product.image}`}
                  src={`https://trendzcosmetics.onrender.com${product.image}`}
                  alt={product?.productName}
                  fill
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Stable Typography Layout */}
              <div className="flex items-start justify-between text-slim uppercase pt-1">
                <div className="space-y-0.5 pr-2">
                  <Link
                    href={`/shop/product/${product?._id}`}
                    className="font-normal text-slate-900 tracking-wide hover:opacity-60 transition-opacity block"
                  >
                    {product?.productName}
                  </Link>
                </div>
                <span className="font-mono text-slate-400 text-medium whitespace-nowrap">
                  {`₦${product.price}`}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}