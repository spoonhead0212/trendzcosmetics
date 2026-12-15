'use client'
import { motion } from "motion/react"
import { AnimatePresence } from "framer-motion";
import { useCartModal } from "../provider/cartContext";
import { CartSlideOver } from "./cartUI";
// ... your other imports

export function CartSlideBox() {
  const { isOpen, closeCart } = useCartModal(); // 👈 Grab state globally

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
        onClick={closeCart}
        className="fixed inset-0 z-50 overflow-hidden font-unbounded text-slate-900">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <CartSlideOver />
        </div>
      )}
    </AnimatePresence>
  );
}