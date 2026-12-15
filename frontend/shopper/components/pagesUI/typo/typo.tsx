'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

// Reusable Fade-In Wrapper Props
interface AnimatedTextProps extends HTMLMotionProps<'h2'> {
  children: ReactNode;
  className?: string;
  delay?: number;
}

// 1. Reusable Heading Component
export const AnimatedHeading = ({
  children,
  className = '',
  delay = 0,
  ...props
}: AnimatedTextProps) => {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`font-trendz-reg-font tracking-tight font-medium text-slate-900 ${className}`}
      {...props}
    >
      {children}
    </motion.h2>
  );
};

// 2. Reusable Paragraph / Body Component
export const AnimatedParagraph = ({
  children,
  className = '',
  delay = 0.1,
  ...props
}: AnimatedTextProps) => {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`font-trendz-reg-font text-xs tracking-wider uppercase text-slate-500 ${className}`}
      {...props}
    >
      {children}
    </motion.p>
  );
};