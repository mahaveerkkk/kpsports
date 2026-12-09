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
  Flame,
  PackageSearch,
  Home,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';

interface NavbarProps {
  announcement?: string;
}

export default function Navbar({
  announcement = 'BESPOKE TEAMWEAR ATELIER — MOQ 12 PCS • 50% ADVANCE BOOKING',
}: NavbarProps) {
  const { items, totalPieces, subtotal, advanceDue, isDrawerOpen, openDrawer, closeDrawer, removeItem } =
    useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <>
      {/* Sleek Signal Ticker */}
      <div className="no-print bg-[#ff3b1d] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] py-2 px-4 text-center">
        <span className="inline-flex items-center gap-2 flex-wrap justify-center">
          <Flame className="w-3.5 h-3.5 fill-white shrink-0" />
          <span>{announcement}</span>
        </span>
      </div>

      {/* Floating Glass Header */}
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#060608]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-white/20 bg-zinc-900">
              <img
                src="/assets/kp_sports_logo.jpeg"
                alt="KP Sports"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="leading-none">
              <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
                KP<span className="text-[#ff3b1d]">.</span>SPORTS
              </span>
              <span className="block text-[9px] uppercase tracking-[0.3em] text-zinc-500 mt-0.5">
                Athletic Atelier
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors relative py-1 group">
              Atelier
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff3b1d] group-hover:w-full transition-all duration-300" />
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="hover:text-white transition-colors inline-flex items-center gap-1 py-1 cursor-pointer uppercase"
              >
                Collections <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180 text-[#ff3b1d]' : ''}`} />
              </button>
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute top-full left-0 mt-2 w-60 rounded-2xl bg-[#0e0e12]/95 backdrop-blur-2xl border border-white/15 p-2 shadow-2xl"
                  >
                    {[
                      { label: 'All 2026 Archive', sub: 'Full custom catalog', href: '/#catalog' },
                      { label: 'Cricket Jerseys', sub: '180 GSM Honeycomb', href: '/#catalog' },
                      { label: 'Football Kits', sub: '4-Way Aero Stretch', href: '/#catalog' },
                      { label: 'Corporate Polos', sub: 'Double Pique Knit', href: '/#catalog' },
                    ].map((entry) => (
                      <Link
                        key={entry.label}
                        href={entry.href}
                        onClick={() => setDropdownOpen(false)}
                        className="block px-3.5 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                      >
                        <div className="text-xs font-extrabold text-white group-hover:text-[#ff3b1d] transition-colors">
                          {entry.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 normal-case tracking-normal">
                          {entry.sub}
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/studio"
              className="hover:text-[#ff3b1d] transition-colors inline-flex items-center gap-1.5 text-zinc-200 relative py-1 group"
            >
              <Palette className="w-3.5 h-3.5 text-[#ff3b1d]" /> 2D Studio
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff3b1d] group-hover:w-full transition-all duration-300" />
            </Link>
            <Link href="/#estimator" className="hover:text-white transition-colors relative py-1 group">
              Quote Lab
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff3b1d] group-hover:w-full transition-all duration-300" />
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#ff3b1d] transition-colors relative py-1 group"
            >
              <PackageSearch className="w-3.5 h-3.5 text-[#ff3b1d]" /> Track Order
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff3b1d] group-hover:w-full transition-all duration-300" />
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-zinc-950 hover:bg-[#ff3b1d] hover:text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kit Bag</span>
              {totalPieces > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#ff3b1d] text-white">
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
              className="md:hidden overflow-hidden border-t border-white/10 bg-[#060608] px-6 py-4 flex flex-col gap-3 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Atelier Home
              </Link>
              <Link href="/#catalog" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Kit Archive
              </Link>
              <Link href="/studio" onClick={() => setMobileOpen(false)} className="py-2 text-[#ff3b1d]">
                2D Design Studio
              </Link>
              <Link href="/#estimator" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Price Estimator
              </Link>
              <Link href="/track" onClick={() => setMobileOpen(false)} className="py-2 text-zinc-200">
                Track Order
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Slide-over Cart Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-full max-w-md bg-[#0b0b0e] border-l border-white/10 h-full flex flex-col shadow-2xl"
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

              {/* Bulk-Tier Discount Progress Bar */}
              {totalPieces > 0 && (() => {
                const nextTier = totalPieces < 25 ? 25 : totalPieces < 50 ? 50 : 100;
                const nextPct = totalPieces < 25 ? '5%' : totalPieces < 50 ? '10%' : '15%';
                const progress = Math.min(100, Math.round((totalPieces / nextTier) * 100));
                const remaining = Math.max(0, nextTier - totalPieces);
                return (
                  <div className="px-6 py-3 bg-zinc-900/70 border-b border-white/10 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-zinc-300">
                        {remaining > 0
                          ? `Add ${remaining} more pcs for ${nextPct} Volume Off`
                          : 'Max 15% Factory Tier Unlocked!'}
                      </span>
                      <span className="text-[#ff3b1d]">{progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#ff3b1d] rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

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
                        <p className="text-xs text-[#ff3b1d] font-semibold mt-0.5">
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
                <div className="p-6 border-t border-white/10 bg-[#060608] space-y-3">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Subtotal ({totalPieces} pcs)</span>
                    <span className="text-zinc-100 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-white">
                    <span>50% Booking Advance (incl. GST)</span>
                    <span className="text-[#ff3b1d]">₹{advanceDue.toLocaleString('en-IN')}</span>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="w-full py-4 rounded-full bg-[#ff3b1d] hover:bg-white hover:text-zinc-950 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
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
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060608]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 grid grid-cols-5 items-center">
        <Link href="/" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-white">
          <Home className="w-4 h-4" />
          <span>Atelier</span>
        </Link>
        <Link href="/#catalog" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-white">
          <LayoutGrid className="w-4 h-4" />
          <span>Archive</span>
        </Link>
        <Link href="/studio" className="flex flex-col items-center gap-1 text-[10px] font-bold text-[#ff3b1d]">
          <Palette className="w-4 h-4" />
          <span>Studio</span>
        </Link>
        <Link href="/track" className="flex flex-col items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-white">
          <PackageSearch className="w-4 h-4" />
          <span>Track</span>
        </Link>
        <button
          onClick={openDrawer}
          className="relative flex flex-col items-center gap-1 text-[10px] font-bold text-white cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-[#ff3b1d]" />
          <span>Bag ({totalPieces})</span>
        </button>
      </nav>
    </>
  );
}
