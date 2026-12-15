'use client';

import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { useReviews } from '@/Hook/tanstackHook/consume';
// import { Review } from '@/types/user';
import { Spinner } from '@/components/ui/spinner';
import Review from '@/components/dashboardComponents/products/review';


// interface Review {
//   id: string;
//   quote: string;
//   author: string;
//   title: string;
// }

export default function ReviewSection() {
  const {data: reviews, isLoading, error} = useReviews()

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading product</p>
  
  return (
    <section className=" bg-[#F7F7F7] sm:py-20">
      {/* Section Header */}
      <div className="max-w-7xl mx-auto mb-12 flex items-center justify-between border-b border-black/10 pb-6">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-xs tracking-[0.2em] uppercase text-slate-500 font-medium"
        >
          Client Perspectives
        </motion.h2>
        <span className="text-xs tracking-widest text-slate-400 font-mono">100 / REVIEWS</span>
      </div>

      {/* 2-Column Review Grid matching the rounded pill card style */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {reviews?.map((review, index) => (
          <motion.div
            key={review._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.15 }}
            className="relative text-slim bg-[#EBEBEB] rounded-[2.5rem] gap-3 md:p-10 shadow-[0_12px_30px_rgb(0,0,0,0.06)] flex flex-col justify-between border border-black/5 group hover:bg-[#E5E5E5] transition-colors max-mobile:p-7"
          >
            {/* Top row: Icon container matching the reference card style */}
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
                <Quote className="w-2.5 h-2.5 fill-current opacity-90" />
              </div>
              <span className="font-mono text-xs text-slate-400 tracking-wider">
                [0{index + 1}]
              </span>
            </div>

            {/* Review Quote Text */}
            <p className="text-shop-light-black text-slim leading-relaxed tracking-wide">
              "{review.review}"
            </p>

            {/* Author Metadata */}
            <div className="pt-2 border-t border-black/10 flex items-baseline justify-between tracking-wider uppercase">
              <span className="text-slate-900">{review.user.name}</span>
              <span className="text-slate-500">{`rating: ${review.rating}`}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}