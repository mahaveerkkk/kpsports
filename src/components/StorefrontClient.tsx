'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Product, StoreSettings } from '@/types';
import Navbar from './Navbar';
import Footer from './Footer';
import {
  Search,
  Star,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Send,
  Palette,
  Award,
  LayoutGrid,
  Sparkles,
  Wind,
  Droplets,
  Eye,
  X,
  MessageCircle,
  Check,
} from 'lucide-react';

interface StorefrontClientProps {
  initialProducts: Product[];
  settings: StoreSettings;
}

const CATEGORIES = [
  { id: 'all', label: 'All Kits' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Football' },
  { id: 'polo', label: 'Corporate Polo' },
  { id: 'activewear', label: 'Activewear' },
] as const;

const MARQUEE_ITEMS = [
  '100% FADE-FREE SUBLIMATION',
  '160–180 GSM DRY-FIT WEAVE',
  'FREE PLAYER NAMES & NUMBERS',
  'MOQ 12 PIECES ONLY',
  '7–10 DAY EXPRESS DISPATCH',
  '50% ADVANCE BOOKING',
  'RAZORPAY VERIFIED',
];

export default function StorefrontClient({ initialProducts, settings }: StorefrontClientProps) {
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'editorial'>('grid');
  const [quickView, setQuickView] = useState<Product | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  const [inqForm, setInqForm] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'cricket',
    quantity: 24,
    message: '',
  });
  const [inqStatus, setInqStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const filteredProducts = useMemo(() => {
    let list = initialProducts.filter((p) => p.isActive !== false);
    if (category !== 'all') list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tag.toLowerCase().includes(q)
      );
    }
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    else if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    return list;
  }, [initialProducts, category, search, sort]);

  const featuredShowcase = useMemo(
    () => initialProducts.filter((p) => p.isFeatured).slice(0, 3),
    [initialProducts]
  );

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setInqStatus('submitting');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inqForm),
      });
      if (!res.ok) throw new Error('Failed');
      setInqStatus('success');

      const waText = `Hi KP Sports! Bulk Quote Request:\nName: ${inqForm.name}\nPhone: ${inqForm.phone}\nCategory: ${inqForm.category}\nQty: ${inqForm.quantity} pcs\nDetails: ${inqForm.message}`;
      window.open(
        `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(waText)}`,
        '_blank'
      );
      setInqForm({ name: '', email: '', phone: '', category: 'cricket', quantity: 24, message: '' });
    } catch {
      setInqStatus('error');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b]">
      {/* Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#c8ff00] origin-left z-50 pointer-events-none"
      />
      <Navbar announcement={settings.announcementText} />

      {/* ASYMMETRIC EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-arch-grid pt-14 pb-20 px-4 sm:px-6 border-b border-white/10">
        <div className="absolute -top-32 right-0 w-[600px] h-[600px] bg-[#c8ff00]/10 blur-[160px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-white/15 text-[#c8ff00] text-[11px] font-extrabold uppercase tracking-[0.2em]">
              <span className="w-2 h-2 rounded-full bg-[#c8ff00] animate-pulse" />
              2026 Pro Teamwear Series
            </div>

            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight text-white leading-[0.92]">
              Engineered <br />
              For{' '}
              <span className="text-[#c8ff00] italic">Victory.</span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Architectural fit meets fade-free full sublimation. Custom cricket, football, and
              corporate kits built for squads that refuse to blend in — starting at{' '}
              <span className="text-white font-bold">MOQ {settings.defaultMoq} pieces</span>.
            </p>

            <div className="flex flex-wrap gap-4 pt-1">
              <a
                href="#catalog"
                className="px-8 py-4 rounded-full bg-[#c8ff00] hover:bg-white text-zinc-950 font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-all shadow-lg shadow-[#c8ff00]/15"
              >
                Shop 2026 Collection <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                href="/studio"
                className="px-8 py-4 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-white font-bold text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-all"
              >
                <Palette className="w-4 h-4 text-[#c8ff00]" /> 2D Jersey Studio
              </Link>
            </div>

            {/* Minimal Telemetry Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-white/10">
              {[
                { val: '50K+', label: 'Kits Delivered' },
                { val: '12 PCS', label: 'Minimum Order' },
                { val: '180 GSM', label: 'Pro Mesh Grade' },
                { val: '7 DAYS', label: 'Express Dispatch' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                >
                  <div className="font-display text-3xl font-extrabold text-white">{stat.val}</div>
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Staggered Asymmetric Lookbook */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {featuredShowcase.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.12, duration: 0.55 }}
                className={idx === 0 ? 'col-span-2' : ''}
              >
                <Link
                  href={`/products/${item.id}`}
                  className={`group relative block rounded-2xl overflow-hidden border border-white/10 bg-zinc-900 hover:border-[#c8ff00]/60 transition-all ${
                    idx === 0 ? 'aspect-[16/10]' : 'aspect-square'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-block text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#c8ff00] text-zinc-950 mb-1.5">
                        {item.tag || item.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                        {item.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-xl font-extrabold text-[#c8ff00]">
                        ₹{item.basePrice}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* KINETIC MARQUEE */}
      <div className="border-b border-white/10 bg-zinc-950 py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.22em] text-zinc-400"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00]" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* FABRIC ENGINEERING & BULK TIERS BENTO */}
      <section className="px-4 sm:px-6 py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#c8ff00]">
                Material Science &amp; Volume Pricing
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white mt-1">
                Built For Peak Output
              </h2>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm">
              Every jersey is cut, sublimated, and flatlock-stitched in-house with automatic volume
              discounts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: '12–24 Pieces',
                badge: 'Standard MOQ',
                desc: 'Base factory rate with free player names, numbers & crest.',
                icon: Layers,
              },
              {
                title: '25–49 Pieces',
                badge: '5% Volume Off',
                desc: '160 GSM Micro-Dot Dry-Fit with moisture-wicking channels.',
                icon: Wind,
              },
              {
                title: '50–99 Pieces',
                badge: '10% Volume Off',
                desc: '180 GSM Honeycomb Mesh built for multi-day tournaments.',
                icon: Droplets,
              },
              {
                title: '100+ Pieces',
                badge: '15% Factory Tier',
                desc: 'Dedicated production line + priority 7-day express dispatch.',
                icon: ShieldCheck,
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 hover:border-[#c8ff00]/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                    <card.icon className="w-5 h-5 text-[#c8ff00]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#c8ff00]/15 text-[#c8ff00]">
                    {card.badge}
                  </span>
                </div>
                <div className="font-display text-2xl font-extrabold uppercase text-white">
                  {card.title}
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE CATALOG */}
      <section id="catalog" className="px-4 sm:px-6 py-16">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#c8ff00]">
                The 2026 Edit
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white mt-1">
                Configure Your Squad Kit
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search kits..."
                  className="w-full sm:w-56 pl-10 pr-4 py-2.5 rounded-full bg-zinc-900 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c8ff00]"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="px-4 py-2.5 rounded-full bg-zinc-900 border border-white/10 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-[#c8ff00]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating">Top Rated</option>
              </select>

              <div className="inline-flex rounded-full bg-zinc-900 border border-white/10 p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#c8ff00] text-zinc-950' : 'text-zinc-400'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Grid
                </button>
                <button
                  onClick={() => setViewMode('editorial')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    viewMode === 'editorial' ? 'bg-[#c8ff00] text-zinc-950' : 'text-zinc-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Lookbook
                </button>
              </div>
            </div>
          </div>

          {/* Animated Category Filter Pills (Mobile Horizontal Snap Scroll) */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap snap-x">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`relative px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white bg-zinc-900/60 border border-white/10'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeCategoryPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#c8ff00] -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 rounded-3xl border border-white/10 bg-zinc-900/30">
              <p className="text-base font-bold text-zinc-300">No kits matched your filter.</p>
              <button
                onClick={() => {
                  setCategory('all');
                  setSearch('');
                }}
                className="mt-3 text-xs font-bold uppercase tracking-wider text-[#c8ff00] underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                viewMode === 'editorial'
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.25) }}
                  className="group rounded-2xl bg-zinc-900/50 border border-white/10 hover:border-[#c8ff00]/60 overflow-hidden flex flex-col transition-all duration-300"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className={`relative overflow-hidden bg-zinc-950 ${
                      viewMode === 'editorial' ? 'aspect-[4/4.6]' : 'aspect-square'
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    {product.tag && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-[#c8ff00]">
                        {product.tag}
                      </span>
                    )}
                    <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md text-[11px] font-bold text-white inline-flex items-center gap-1">
                      <Star className="w-3 h-3 text-[#c8ff00] fill-[#c8ff00]" /> {product.rating}
                    </span>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">
                        {product.category} • MOQ {product.moq}
                      </div>
                      <Link href={`/products/${product.id}`}>
                        <h3 className="text-base font-bold text-white mt-1 group-hover:text-[#c8ff00] transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-2xl font-extrabold text-white">
                          ₹{product.basePrice}
                        </div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wider">
                          per piece
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQuickView(product)}
                          className="p-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
                          title="Quick View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={`/products/${product.id}`}
                          className="px-4 py-2.5 rounded-full bg-white group-hover:bg-[#c8ff00] text-zinc-950 font-extrabold text-xs uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                        >
                          Configure <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HIGH-CONTRAST EDITORIAL BONE-WHITE BULK QUOTE SECTION */}
      <section id="inquiry" className="px-4 sm:px-6 py-16">
        <div className="max-w-6xl mx-auto rounded-3xl bg-zinc-100 text-zinc-950 p-7 sm:p-12 grid md:grid-cols-12 gap-10 items-center shadow-2xl">
          <div className="md:col-span-5 space-y-4">
            <span className="inline-block text-[11px] font-black uppercase tracking-[0.22em] px-3 py-1 rounded-full bg-zinc-950 text-[#c8ff00]">
              Bespoke Tournament Desk
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.95]">
              Ordering 50+ Kits? Get Factory Rates.
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Submit your squad requirements. Our design lab will deliver a free 2D digital mockup
              and volume quote within 2 hours.
            </p>
            <ul className="space-y-2 text-xs font-bold text-zinc-800 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-zinc-950" /> Free 2D mockup before booking
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-zinc-950" /> GST tax invoice for clubs &amp; corporates
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-zinc-950" /> Tracked directly in our CRM desk
              </li>
            </ul>
          </div>

          <form onSubmit={handleInquirySubmit} className="md:col-span-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                value={inqForm.name}
                onChange={(e) => setInqForm({ ...inqForm, name: e.target.value })}
                placeholder="Your Name / Club Name *"
                className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
              />
              <input
                required
                value={inqForm.phone}
                onChange={(e) => setInqForm({ ...inqForm, phone: e.target.value })}
                placeholder="WhatsApp / Phone *"
                className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <input
                type="email"
                value={inqForm.email}
                onChange={(e) => setInqForm({ ...inqForm, email: e.target.value })}
                placeholder="Email (optional)"
                className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
              />
              <select
                value={inqForm.category}
                onChange={(e) => setInqForm({ ...inqForm, category: e.target.value })}
                className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
              >
                <option value="cricket">Cricket Jerseys</option>
                <option value="football">Football Kits</option>
                <option value="polo">Corporate Polos</option>
                <option value="activewear">Tracksuits / Gym</option>
              </select>
              <input
                type="number"
                min={12}
                required
                value={inqForm.quantity}
                onChange={(e) => setInqForm({ ...inqForm, quantity: Number(e.target.value) })}
                placeholder="Qty (min 12)"
                className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
            </div>
            <textarea
              rows={3}
              value={inqForm.message}
              onChange={(e) => setInqForm({ ...inqForm, message: e.target.value })}
              placeholder="Colors, collar style, sponsor logo, delivery city..."
              className="w-full px-4 py-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
            />
            <button
              type="submit"
              disabled={inqStatus === 'submitting'}
              className="w-full py-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-[#c8ff00] font-black text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {inqStatus === 'submitting' ? 'Submitting...' : 'Request Free Mockup & Quote'}
            </button>
            {inqStatus === 'success' && (
              <p className="text-xs text-emerald-700 font-bold">
                Quote saved! Opening WhatsApp for instant mockup support.
              </p>
            )}
          </form>
        </div>
      </section>

      <Footer whatsappNumber={settings.whatsappNumber} />

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickView && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickView(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#111114] border border-white/15 overflow-hidden grid sm:grid-cols-2 shadow-2xl"
            >
              <button
                onClick={() => setQuickView(null)}
                className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/60 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-square bg-zinc-950">
                <img src={quickView.image} alt={quickView.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#c8ff00]">
                    {quickView.category} • MOQ {quickView.moq} PCS
                  </span>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-white leading-none">
                    {quickView.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{quickView.description}</p>
                  <ul className="space-y-1.5 pt-2">
                    {quickView.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-[#c8ff00] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-display text-3xl font-extrabold text-white">
                      ₹{quickView.basePrice}
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase">Base Rate / Pc</div>
                  </div>
                  <Link
                    href={`/products/${quickView.id}`}
                    className="px-5 py-3 rounded-full bg-[#c8ff00] hover:bg-white text-zinc-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    Configure Squad <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Concierge */}
      <a
        href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent('Hi KP Sports! I need help with a custom teamwear order.')}`}
        target="_blank"
        rel="noreferrer"
        className="no-print fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 px-4 py-3 rounded-full bg-[#c8ff00] hover:bg-white text-zinc-950 font-black text-xs uppercase tracking-wider shadow-2xl shadow-black/60 inline-flex items-center gap-2 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">Design Desk</span>
      </a>
    </div>
  );
}
