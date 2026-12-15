'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
// import { SlideImage } from './slideImage';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  badge?: string;
  ctaText: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'Your Skin, Your Glow',
    subtitle: 'Discover skincare essentials that nourish your skin, boost your glow, and make every day a little more radiant.',
    image: '/image/hero/hero-1.jpg',
    badge: 'SKIN CARE',
    ctaText: 'Explore Skincare',
  },
  {
    id: 2,
    title: 'Beauty Without Limits',
    subtitle: 'From everyday essentials to bold statement looks, find the perfect makeup to express your unique style.',
    image: '/image/hero/hero-2.jpg',
    badge: 'MAKE UP',
    ctaText: 'Explore Makeup',
  },
  {
    id: 3,
    title: 'Love Your Hair, Every Day',
    subtitle: 'Give your hair the care it deserves with nourishing essentials designed to help keep every strand looking its best.',
    image: '/image/hero/hero-3.jpg',
    badge: 'HAIR CARE',
    ctaText: 'Explore Hair Care',
  },
];

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  // direction track: 1 = moving forward (1->2->3), -1 = moving backward (3->2->1)
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  // Ping-pong advancement logic
  const handleNext = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      if (direction === 1) {
        if (prevIndex === slides.length - 1) {
          setDirection(-1); // Reached slide 3, switch direction to backward
          return prevIndex - 1;
        }
        return prevIndex + 1;
      } else {
        if (prevIndex === 0) {
          setDirection(1); // Reached slide 1, switch direction to forward
          return prevIndex + 1;
        }
        return prevIndex - 1;
      }
    });
  }, [direction]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      if (prevIndex === 0) {
        setDirection(-1);
        return slides.length - 1;
      }
      return prevIndex - 1;
    });
  }, []);

  // Auto-scroll effect (slides every 4.5 seconds)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [handleNext, isPaused]);

  const currentSlide = slides[currentIndex];
  

  return (
    <section 
      className="relative w-full h-[85vh] min-h-[550px] max-h-[800px] overflow-hidden bg-slate-950 font-trendz-reg-font"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-0 z-0"
        >
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover object-center"
          />
          {/* Dark Overlay Gradient for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-6 md:px-12 flex items-center">
        <div className="max-w-2xl text-white space-y-5">
          {/* Badge */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.badge}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              {currentSlide.badge && (
                <span className="inline-block px-3 py-1 text-[11px] font-bold tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 rounded-full">
                  {currentSlide.badge}
                </span>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Heading */}
          <AnimatePresence mode="wait">
            <motion.h1
              key={currentSlide.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight"
            >
              {currentSlide.title}
            </motion.h1>
          </AnimatePresence>

          {/* Subtitle */}
          <AnimatePresence mode="wait">
            <motion.p
              key={currentSlide.subtitle}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base md:text-lg text-slate-300 font-normal max-w-lg leading-relaxed"
            >
              {currentSlide.subtitle}
            </motion.p>
          </AnimatePresence>

          {/* Call To Action Buttons */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id + '-cta'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="pt-2 flex items-center gap-4"
            >
              <button
                type="button"
                className="px-6 py-3 bg-white text-slate-900 font-semibold text-sm rounded-xl shadow-lg hover:bg-slate-100 transition-colors"
              >
                {currentSlide.ctaText}
              </button>
              
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Manual Navigation Controls (Left / Right Buttons) */}
      <div className="absolute bottom-8 right-8 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Slide"
          className="p-3 bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-full text-white hover:bg-slate-800 hover:border-slate-500 transition-all active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Play / Pause Toggle Indicator */}
        <button
          type="button"
          onClick={() => setIsPaused(!isPaused)}
          aria-label={isPaused ? "Play" : "Pause"}
          className="p-3 bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-full text-white hover:bg-slate-800 transition-all"
        >
          {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-slate-300" />}
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Slide"
          className="p-3 bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-full text-white hover:bg-slate-800 hover:border-slate-500 transition-all active:scale-95"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Slide Indicators / Dots */}
      <div className="absolute bottom-8 left-6 md:left-12 z-20 flex items-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => {
              setDirection(index > currentIndex ? 1 : -1);
              setCurrentIndex(index);
            }}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 bg-emerald-400'
                : 'w-2 bg-slate-600/70 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </section>
  );
}