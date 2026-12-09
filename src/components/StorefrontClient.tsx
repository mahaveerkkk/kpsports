'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Product, StoreSettings } from '@/types';
import { getProductPriceForQty, getDiscountTierLabel } from '@/lib/catalog-data';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrambleText from './ScrambleText';
import {
  Search,
  Star,
  ArrowUpRight,
  CheckCircle2,
  Send,
  Palette,
  Eye,
  X,
  MessageCircle,
  Check,
  SlidersHorizontal,
  Sparkles,
  Flame,
  Wind,
} from 'lucide-react';

interface StorefrontClientProps {
  initialProducts: Product[];
  settings: StoreSettings;
}

const CATEGORIES = [
  { id: 'all', label: 'All Archive' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Football' },
  { id: 'polo', label: 'Corporate Polo' },
  { id: 'activewear', label: 'Activewear' },
] as const;

const MARQUEE_ITEMS = [
  'KP.SPORTS ATELIER',
  '100% FADE-FREE SUBLIMATION',
  '160–180 GSM DRY-FIT',
  'FREE PLAYER NAMES & NUMBERS',
  'MOQ 12 PIECES',
  '7-DAY EXPRESS DISPATCH',
];

const ESTIMATOR_BASE: Record<string, { label: string; price: number }> = {
  cricket: { label: 'Cricket Jersey', price: 329 },
  football: { label: 'Football Kit', price: 299 },
  polo: { label: 'Corporate Polo', price: 349 },
  activewear: { label: 'Tracksuit / Gym', price: 499 },
};

const FABRIC_MODES = {
  match: {
    title: 'Match Mode — 180 GSM Honeycomb',
    desc: 'Built for 50-over tournaments and 90-minute league fixtures. Structured honeycomb micro-vents accelerate sweat evaporation.',
    breathability: 96,
    stretch: 88,
    durability: 98,
    collar: 'Chinese / Polo Placket',
  },
  training: {
    title: 'Training Mode — 145 GSM Aero',
    desc: 'Feather-light 4-way stretch knit engineered for high-intensity drills, gym sessions, and summer conditioning.',
    breathability: 99,
    stretch: 97,
    durability: 91,
    collar: 'Athletic Crew / V-Neck',
  },
} as const;

export default function StorefrontClient({ initialProducts, settings }: StorefrontClientProps) {
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [fabricMode, setFabricMode] = useState<'match' | 'training'>('match');

  // Cursor-reactive 3D parallax in Hero
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const fgShiftX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const fgShiftY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  function handleHeroMouseMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleHeroMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  // Interactive Hero Spotlight Switcher
  const heroKits = useMemo(() => initialProducts.filter((p) => p.isFeatured).slice(0, 4), [initialProducts]);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const activeHero = heroKits[activeHeroIdx] || initialProducts[0];

  // Scroll-Driven Storytelling Section
  const storyRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const storyBgX = useTransform(storyProgress, [0, 1], ['8%', '-22%']);
  const strokeDraw = useTransform(storyProgress, [0.1, 0.65], [0, 1]);

  // Interactive Squad Quote Estimator
  const [estQty, setEstQty] = useState(30);
  const [estCat, setEstCat] = useState<string>('cricket');
  const estBase = ESTIMATOR_BASE[estCat]?.price || 329;
  const estUnit = getProductPriceForQty(estBase, estQty);
  const estTotal = estUnit * estQty;
  const estSaved = (estBase - estUnit) * estQty;
  const estAdvance = Math.round(estTotal * 1.18 * 0.5);

  // Global Scroll Progress Bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  // Bulk Inquiry Form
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

  const activeSpec = FABRIC_MODES[fabricMode];

  return (
    <div className="min-h-screen flex flex-col bg-[#060608]">
      {/* Top Scroll Progress */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#ff3b1d] origin-left z-50 pointer-events-none"
      />
      <Navbar announcement={settings.announcementText} />

      {/* 1. MULTI-LAYERED CURSOR-REACTIVE 3D HERO */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative overflow-hidden bg-carbon-grid pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6 border-b border-white/10"
        style={{ perspective: 1200 }}
      >
        <div className="absolute -top-40 -right-20 w-[550px] h-[550px] bg-[#ff3b1d]/15 blur-[160px] rounded-full pointer-events-none" />

        {/* Parallax Background Watermark Layer */}
        <motion.div
          style={{ x: bgShiftX, y: bgShiftY }}
          className="hidden lg:block absolute top-10 right-10 font-display text-[220px] font-extrabold text-white/[0.025] leading-none select-none pointer-events-none"
        >
          KP.26
        </motion.div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-extrabold uppercase tracking-[0.22em] text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-[#ff3b1d] animate-ping" />
              <ScrambleText text="SEASON 2026 • MADE IN INDIA" />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-extrabold uppercase tracking-tight text-white leading-[0.95]">
              Bespoke <br />
              Teamwear <br />
              <span className="text-[#ff3b1d]">Atelier.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 max-w-lg leading-relaxed">
              Precision-cut 180 GSM performance fabrics with zero-fade Italian sublimation. Build
              your entire squad roster online — starting at{' '}
              <span className="text-white font-bold">MOQ {settings.defaultMoq} pieces</span>.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#catalog"
                className="px-7 py-4 rounded-full bg-[#ff3b1d] hover:bg-white hover:text-zinc-950 text-white font-extrabold text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-all shadow-lg shadow-[#ff3b1d]/25"
              >
                Explore Archive <ArrowUpRight className="w-4 h-4" />
              </a>
              <Link
                href="/studio"
                className="px-7 py-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-all"
              >
                <Palette className="w-4 h-4 text-[#ff3b1d]" /> 2D Studio
              </Link>
            </div>

            {/* Interactive Hero Kit Switcher */}
            {heroKits.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-500">
                  Live Spotlight Switcher
                </div>
                <div className="flex flex-wrap gap-2">
                  {heroKits.map((kit, idx) => (
                    <button
                      key={kit.id}
                      onClick={() => setActiveHeroIdx(idx)}
                      className={`px-3.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        activeHeroIdx === idx
                          ? 'bg-white text-zinc-950 shadow-lg'
                          : 'bg-zinc-900/80 text-zinc-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      0{idx + 1}. {kit.category.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Multi-Layered 3D Parallax Spotlight Card */}
          {activeHero && (
            <div className="lg:col-span-6 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHero.id}
                  style={{ rotateX: cardRotateX, rotateY: cardRotateY, transformStyle: 'preserve-3d' }}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.97 }}
                  transition={{ duration: 0.35 }}
                  className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0e0e12] shadow-2xl"
                >
                  <div data-cursor="EXPLORE" className="aspect-[4/3.6] relative overflow-hidden">
                    <img
                      src={activeHero.image}
                      alt={activeHero.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/20 to-transparent" />

                    {/* Foreground Parallax Floating Badges */}
                    <motion.div
                      style={{ x: fgShiftX, y: fgShiftY }}
                      className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none"
                    >
                      <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        180 GSM Dry-Fit
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#ff3b1d] text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg">
                        {activeHero.tag || 'Atelier Pick'}
                      </span>
                    </motion.div>

                    <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-widest text-[#ff3b1d]">
                          {activeHero.category} • MOQ {activeHero.moq}
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white mt-0.5">
                          {activeHero.title}
                        </h2>
                      </div>
                      <Link
                        href={`/products/${activeHero.id}`}
                        className="px-5 py-3 rounded-full bg-white hover:bg-[#ff3b1d] hover:text-white text-zinc-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                      >
                        ₹{activeHero.basePrice} • Configure <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* 2. KINETIC MARQUEE */}
      <div className="border-b border-white/10 bg-[#0b0b0e] py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.24em] text-zinc-400"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff3b1d]" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* 3. SCROLL-DRIVEN STORYTELLING + SVG CONNECTED PATH */}
      <section ref={storyRef} className="relative overflow-hidden px-4 sm:px-6 py-16 sm:py-20 border-b border-white/10">
        {/* Scroll-linked background giant headline */}
        <motion.div
          style={{ x: storyBgX }}
          className="hidden md:block whitespace-nowrap font-display text-[110px] font-extrabold uppercase text-white/[0.025] select-none pointer-events-none mb-4"
        >
          ENGINEERED FOR VICTORY • SUBLIMATED IN INDIA •
        </motion.div>

        <div className="max-w-7xl mx-auto relative">
          {/* Connected SVG stroke path on desktop */}
          <svg
            className="hidden lg:block absolute top-11 left-12 right-12 w-[calc(100%-6rem)] h-4 pointer-events-none z-0"
            viewBox="0 0 1000 20"
            preserveAspectRatio="none"
          >
            <motion.line
              x1="0"
              y1="10"
              x2="1000"
              y2="10"
              stroke="#ff3b1d"
              strokeWidth="2"
              strokeDasharray="6 6"
              style={{ pathLength: strokeDraw }}
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {[
              { step: '01', title: 'Select Base Kit', desc: 'Pick Cricket, Football, Polo or Tracksuit & GSM grade.' },
              { step: '02', title: 'Squad Roster', desc: 'Add player names, numbers & sizes XS–3XL or paste CSV.' },
              { step: '03', title: '50% Advance', desc: 'Lock production slot securely via Razorpay + GST invoice.' },
              { step: '04', title: '7-Day Dispatch', desc: 'Live order tracking from print floor to your doorstep.' },
            ].map((s, idx) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ delay: idx * 0.08, type: 'spring', stiffness: 260, damping: 20 }}
                className="p-6 rounded-2xl bg-[#0c0c10] border border-white/10 hover:border-[#ff3b1d]/60 transition-colors"
              >
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#ff3b1d] text-white font-display text-lg font-extrabold">
                  {s.step}
                </div>
                <h3 className="text-base font-bold text-white mt-4">{s.title}</h3>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE FABRIC MODE TOGGLE + BUDGET ESTIMATOR */}
      <section id="estimator" className="px-4 sm:px-6 py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8">
          {/* Interactive Mode Comparison Card */}
          <div className="lg:col-span-5 rounded-3xl bg-[#0c0c10] border border-white/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#ff3b1d]">
                  Fabric Lab Comparison
                </span>
                <div className="inline-flex rounded-full bg-zinc-900 border border-white/10 p-1">
                  <button
                    onClick={() => setFabricMode('match')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      fabricMode === 'match' ? 'bg-[#ff3b1d] text-white' : 'text-zinc-400'
                    }`}
                  >
                    <Flame className="w-3 h-3" /> Match
                  </button>
                  <button
                    onClick={() => setFabricMode('training')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      fabricMode === 'training' ? 'bg-[#ff3b1d] text-white' : 'text-zinc-400'
                    }`}
                  >
                    <Wind className="w-3 h-3" /> Training
                  </button>
                </div>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
                {activeSpec.title}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{activeSpec.desc}</p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { label: 'Airflow & Sweat Wicking', val: activeSpec.breathability },
                { label: '4-Way Stretch Mobility', val: activeSpec.stretch },
                { label: 'Sublimation Wash Durability', val: activeSpec.durability },
              ].map((meter) => (
                <div key={meter.label} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-zinc-300">{meter.label}</span>
                    <span className="text-[#ff3b1d]">{meter.val}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      animate={{ width: `${meter.val}%` }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                      className="h-full bg-[#ff3b1d] rounded-full"
                    />
                  </div>
                </div>
              ))}
              <div className="pt-2 text-[11px] text-zinc-500 font-semibold">
                Recommended Collar: <span className="text-white">{activeSpec.collar}</span>
              </div>
            </div>
          </div>

          {/* Squad Budget Slider Estimator */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#121217] to-[#09090c] border border-white/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#ff3b1d]">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Interactive Squad Estimator
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white">
                Calculate Volume Savings
              </h2>

              <div className="flex flex-wrap gap-2">
                {Object.entries(ESTIMATOR_BASE).map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => setEstCat(key)}
                    className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-all ${
                      estCat === key
                        ? 'bg-[#ff3b1d] text-white'
                        : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-400">Squad Quantity</span>
                  <span className="text-white text-base">{estQty} Pieces</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={200}
                  value={estQty}
                  onChange={(e) => setEstQty(Number(e.target.value))}
                  className="w-full accent-[#ff3b1d] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-semibold">
                  <span>12 (MOQ)</span>
                  <span>25 (5% Off)</span>
                  <span>50 (10% Off)</span>
                  <span>100+ (15% Off)</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#060608] border border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#ff3b1d]">
                  {getDiscountTierLabel(estQty)}
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-0.5">
                  ₹{estUnit} <span className="text-xs font-sans font-normal text-zinc-500">/ pc</span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  50% Advance: <span className="text-white font-bold">₹{estAdvance.toLocaleString('en-IN')}</span>
                  {estSaved > 0 && (
                    <span className="ml-2 text-emerald-400 font-bold">
                      (Save ₹{estSaved.toLocaleString('en-IN')})
                    </span>
                  )}
                </div>
              </div>
              <a
                href="#catalog"
                className="px-6 py-3.5 rounded-full bg-white hover:bg-[#ff3b1d] hover:text-white text-zinc-950 font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
              >
                Pick Design <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NUMBERED ARCHIVE CATALOG WITH SPECULAR GLINT HOVER */}
      <section id="catalog" className="px-4 sm:px-6 py-16">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#ff3b1d]">
                <ScrambleText text="THE 2026 ARCHIVE" />
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white mt-1">
                Select &amp; Customize
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search archive..."
                  className="w-full sm:w-56 pl-10 pr-4 py-2.5 rounded-full bg-zinc-900 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#ff3b1d]"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="px-4 py-2.5 rounded-full bg-zinc-900 border border-white/10 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-[#ff3b1d]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Horizontal Snap-Scroll Category Chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap snap-x">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`relative shrink-0 snap-start px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-white bg-zinc-900/70 border border-white/10'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeArchivePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#ff3b1d] -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Archive Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 rounded-3xl border border-white/10 bg-zinc-900/30">
              <p className="text-base font-bold text-zinc-300">No kits matched your filter.</p>
              <button
                onClick={() => {
                  setCategory('all');
                  setSearch('');
                }}
                className="mt-3 text-xs font-bold uppercase tracking-wider text-[#ff3b1d] underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  whileHover={{ y: -4 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.2) }}
                  className="group relative rounded-2xl bg-[#0c0c10] border border-white/10 hover:border-[#ff3b1d]/70 overflow-hidden flex flex-col transition-colors duration-300"
                >
                  {/* Specular light-shine sweep on hover */}
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent z-10" />

                  <Link href={`/products/${product.id}`} data-cursor="CUSTOMIZE" className="relative aspect-square overflow-hidden bg-zinc-950">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-black text-zinc-300">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    {product.tag && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#ff3b1d] text-[10px] font-extrabold uppercase tracking-wider text-white">
                        {product.tag}
                      </span>
                    )}
                  </Link>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-bold">
                        <span>{product.category} • MOQ {product.moq}</span>
                        <span className="inline-flex items-center gap-1 text-zinc-300">
                          <Star className="w-3 h-3 text-[#ff3b1d] fill-[#ff3b1d]" /> {product.rating}
                        </span>
                      </div>
                      <Link href={`/products/${product.id}`}>
                        <h3 className="text-base font-bold text-white mt-1.5 group-hover:text-[#ff3b1d] transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-2xl font-extrabold text-white">
                          ₹{product.basePrice}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          ₹{getProductPriceForQty(product.basePrice, 100)} @ 100+
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQuickView(product)}
                          className="p-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 cursor-pointer"
                          title="Quick View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={`/products/${product.id}`}
                          className="px-4 py-2.5 rounded-full bg-white group-hover:bg-[#ff3b1d] group-hover:text-white text-zinc-950 font-extrabold text-xs uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                        >
                          Build <ArrowUpRight className="w-3.5 h-3.5" />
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

      {/* CURVED HALF-CIRCLE ARCHITECTURAL DIVIDER */}
      <div className="relative h-14 sm:h-20 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-28 sm:h-40 bg-[#f4f3ef] rounded-t-[100%]" />
      </div>

      {/* 6. EDITORIAL IVORY CONVERSION CTA & BULK QUOTE */}
      <section id="inquiry" className="bg-[#f4f3ef] text-zinc-950 px-4 sm:px-6 pt-6 pb-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="md:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] px-3 py-1 rounded-full bg-zinc-950 text-white">
              <Sparkles className="w-3 h-3 text-[#ff3b1d]" /> Custom Tournament Desk
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.95]">
              Need Custom Artwork?
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Send your squad details and get a free digital jersey mockup + factory quote within 2
              hours.
            </p>
            <ul className="space-y-2 text-xs font-bold text-zinc-800 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ff3b1d]" /> Free 2D mockup before booking
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ff3b1d]" /> GST billing for clubs &amp; corporates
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
              className="w-full py-4 rounded-full bg-zinc-950 hover:bg-[#ff3b1d] text-white font-black text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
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
              className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#0e0e12] border border-white/15 overflow-hidden grid sm:grid-cols-2 shadow-2xl"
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
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#ff3b1d]">
                    {quickView.category} • MOQ {quickView.moq} PCS
                  </span>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-white leading-none">
                    {quickView.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{quickView.description}</p>
                  <ul className="space-y-1.5 pt-2">
                    {quickView.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-[#ff3b1d] shrink-0 mt-0.5" />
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
                    className="px-5 py-3 rounded-full bg-[#ff3b1d] hover:bg-white hover:text-zinc-950 text-white font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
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
        className="no-print fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 px-4 py-3 rounded-full bg-[#ff3b1d] hover:bg-white hover:text-zinc-950 text-white font-black text-xs uppercase tracking-wider shadow-2xl shadow-black/60 inline-flex items-center gap-2 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">Design Desk</span>
      </a>
    </div>
  );
}
