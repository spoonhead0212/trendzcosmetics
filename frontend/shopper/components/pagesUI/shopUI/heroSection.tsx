'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="relative w-full  min-h-100 flex flex-col justify-between bg-stone-900 text-white">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="image/hero/shop-hero.jpg"
          alt="Editorial store hero"
          className="w-full h-full object-cover object-center opacity-75 scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Hero Content with Fade-In Animation */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-12 pb-20 flex align-middle flex-col justify-end grow">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <h1 className="text-4xl text-center sm:text-6xl max-mobile:text-4xl/12 font-unbounded tracking-tight uppercase leading-none">
            shop your way
          </h1>
        </motion.div>
      </div>
    </section>
  );
}