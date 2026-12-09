'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import {
  ShoppingBag,
  Menu,
  X,
  Trash2,
  ArrowRight,
  Palette,
  Zap,
  PackageSearch,
  Home,
  LayoutGrid,
} from 'lucide-react';

interface NavbarProps {
  announcement?: string;
}

export default function Navbar({
  announcement = 'BULK ORDERS ONLY: MOQ 12 Pieces | 50% Advance Payment Required for Production',
}: NavbarProps) {
  const { items, totalPieces, subtotal, advanceDue, isDrawerOpen, openDrawer, closeDrawer, removeItem } =
    useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Editorial Top Ticker */}
      <div className="no-print bg-[#c8ff00] text-zinc-950 text-[11px] font-extrabold uppercase tracking-[0.14em] py-2 px-4 text-center">
        <span className="inline-flex items-center gap-2 flex-wrap justify-center">
          <Zap className="w-3.5 h-3.5 fill-zinc-950 shrink-0" />
          <span>{announcement}</span>
          <Link href="/#catalog" className="underline underline-offset-4 hover:opacity-70 ml-1">
            Shop Edit
          </Link>
        </span>
      </div>

      {/* Glassmorphic Architectural Header */}
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/15 bg-zinc-900">
              <img
                src="/assets/kp_sports_logo.jpeg"
                alt="KP Sports"
                className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
              />
            </div>
            <div>
              <span className="font-display text-2xl font-extrabold tracking-tight text-white uppercase">
                KP<span className="text-[#c8ff00]">SPORTS</span>
              </span>
              <span className="block text-[9px] uppercase tracking-[0.28em] text-zinc-400 -mt-1">
                Performance Lab
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/#catalog" className="hover:text-white transition-colors">
              Collection
            </Link>
            <Link
              href="/studio"
              className="hover:text-[#c8ff00] transition-colors inline-flex items-center gap-1.5 text-zinc-200"
            >
              <Palette className="w-3.5 h-3.5 text-[#c8ff00]" /> 2D Studio
            </Link>
            <Link href="/#inquiry" className="hover:text-white transition-colors">
              Bulk Quote
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#c8ff00] transition-colors"
            >
              <PackageSearch className="w-3.5 h-3.5 text-[#c8ff00]" /> Track Order
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-zinc-950 hover:bg-[#c8ff00] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kit Bag</span>
              {totalPieces > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-zinc-950 text-[#c8ff00]">
                  {totalPieces}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-200"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-white/10 bg-[#09090b] px-6 py-4 flex flex-col gap-3 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Home
              </Link>
              <Link href="/#catalog" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Collection
              </Link>
              <Link href="/studio" onClick={() => setMobileOpen(false)} className="py-2 text-[#c8ff00]">
                2D Design Studio
              </Link>
              <Link href="/#inquiry" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Bulk Inquiry
              </Link>
              <Link href="/track" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Track Order
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Animated Slide-over Cart Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-full max-w-md bg-[#0c0c0f] border-l border-white/10 h-full flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-2xl font-extrabold uppercase text-white tracking-tight">
                    Team Kit Bag
                  </h3>
                  <p className="text-xs text-zinc-400">{totalPieces} total pieces configured</p>
                </div>
                <button
                  onClick={closeDrawer}
                  className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.length === 0 ? (
                  <div className="text-center py-20">
                    <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                    <p className="text-zinc-200 font-bold text-sm uppercase tracking-wider">
                      Kit bag is empty
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Select any jersey and configure your squad roster (MOQ 12).
                    </p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="p-4 rounded-2xl bg-zinc-900/70 border border-white/10 flex gap-4"
                    >
                      <img
                        src={item.customDesignPreview || item.image}
                        alt={item.title}
                        className="w-20 h-20 rounded-xl object-cover border border-white/10 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-bold text-white truncate">{item.title}</h4>
                          <button
                            onClick={() => removeItem(item.cartItemId)}
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#c8ff00] font-semibold mt-0.5">
                          {item.teamName || 'Custom Squad'} • {item.quantity} pcs
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                          {item.fabric} • {item.collar}
                        </p>
                        <p className="text-sm font-black text-white mt-2">
                          ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="p-6 border-t border-white/10 bg-[#09090b] space-y-3">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Subtotal ({totalPieces} pcs)</span>
                    <span className="text-zinc-100 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-white">
                    <span>50% Booking Advance (incl. GST)</span>
                    <span className="text-[#c8ff00]">₹{advanceDue.toLocaleString('en-IN')}</span>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="w-full py-4 rounded-full bg-[#c8ff00] hover:bg-white text-zinc-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
                  >
                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Sticky Mobile App Bottom Navigation Bar */}
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 grid grid-cols-5 items-center">
        <Link href="/" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-[#c8ff00]">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link href="/#catalog" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-[#c8ff00]">
          <LayoutGrid className="w-4 h-4" />
          <span>Catalog</span>
        </Link>
        <Link href="/studio" className="flex flex-col items-center gap-1 text-[10px] font-bold text-[#c8ff00]">
          <Palette className="w-4 h-4" />
          <span>Studio</span>
        </Link>
        <Link href="/track" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-[#c8ff00]">
          <PackageSearch className="w-4 h-4" />
          <span>Track</span>
        </Link>
        <button
          onClick={openDrawer}
          className="relative flex flex-col items-center gap-1 text-[10px] font-bold text-white cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-[#c8ff00]" />
          <span>Bag ({totalPieces})</span>
        </button>
      </nav>
    </>
  );
}
