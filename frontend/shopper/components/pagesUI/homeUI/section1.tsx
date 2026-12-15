'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AnimatedHeading, AnimatedParagraph } from '../typo/typo';
import { useGetAllProducts } from '@/Hook/tanstackHook/consume';
import { useMemo } from 'react';
import { Spinner } from '@/components/ui/spinner';

const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function Section1() {
    const {data: items, isLoading, error} = useGetAllProducts()

    const products = useMemo(() => {
        return items?.data.slice(0, 6)
    }, [items])

    if (isLoading) return <Spinner />
    if (error) return <p>Error loading product</p>

  return (
    <section className="w-full min-h-screen py-12 md:py-20">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto mb-16 flex flex-col md:flex-row md:items-end justify-between border-b border-black/10 pb-6 gap-4">
        <div>
          <AnimatedParagraph delay={0}>shop</AnimatedParagraph>
          <AnimatedHeading delay={0.1} className="text-3xl sm:text-4xl mt-1 font-light uppercase tracking-widest">
            All Products
          </AnimatedHeading>
        </div>
        
      </div>

      {/* Grid Layout matching the editorial design */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 mb-7">
        {products?.map((product, index) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: index * 0.08 }}
            className="group flex flex-col justify-between h-full"
          >
            {/* Image Container with subtle zoom */}
            <div className="relative aspect-4/5 w-full overflow-hidden bg-stone-200 mb-2">
              <img
                crossOrigin="anonymous"
                src={`${URL}${product.image}`}
                alt={product.productName}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            {/* Bottom Metadata bar: Number on left, Linked Title on right */}
            <div className="flex items-center justify-between text-slim uppercase tracking-widest text-slate-800 pt-1">
              <span className="text-slate-400">{`₦${product.price}`}</span> 
              
              <div className='flex flex-col gap-1'>
                <Link
                href={`shop/product/${product._id}`}
                className="hover:opacity-50 transition-opacity underline-offset-4 hover:underline text-right"
                >
                {product.productName}
              </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <AnimatedParagraph delay={0.2} className="lowercase text-slate-400 mt-4 flex justify-end-safe">
          <Link className='text-1xl text-slate-400 hover:border-slate-400 hover:border-b' prefetch={false} href='/shop'>shop more</Link>
        </AnimatedParagraph>
    </section>
  );
}