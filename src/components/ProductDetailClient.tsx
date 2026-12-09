'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PlayerRosterEntry, Product } from '@/types';
import { getDiscountTierLabel, getProductPriceForQty } from '@/lib/catalog-data';
import { useCart } from '@/context/CartContext';
import Navbar from './Navbar';
import Footer from './Footer';
import {
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Upload,
  ShoppingBag,
  Users,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';

const SIZES: PlayerRosterEntry['size'][] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [teamName, setTeamName] = useState('');
  const [fabric, setFabric] = useState(product.fabrics?.[0] || '160 GSM Micro-Dot Dry-Fit');
  const [collar, setCollar] = useState(product.collars?.[0] || 'Round Neck');
  const [sponsorLogo, setSponsorLogo] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [roster, setRoster] = useState<PlayerRosterEntry[]>(() =>
    Array.from({ length: product.moq || 12 }, (_, idx) => ({
      name: '',
      number: String(idx + 1),
      size: 'M',
    }))
  );

  const [bulkPaste, setBulkPaste] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const qty = roster.length;
  const unitPrice = getProductPriceForQty(product.basePrice, qty);
  const tierLabel = getDiscountTierLabel(qty);
  const subtotal = unitPrice * qty;

  function adjustQty(targetQty: number) {
    const safeQty = Math.max(product.moq || 12, targetQty);
    setRoster((prev) => {
      if (safeQty > prev.length) {
        const extra = Array.from({ length: safeQty - prev.length }, (_, i) => ({
          name: '',
          number: String(prev.length + i + 1),
          size: 'M' as const,
        }));
        return [...prev, ...extra];
      }
      return prev.slice(0, safeQty);
    });
  }

  function updatePlayer(idx: number, patch: Partial<PlayerRosterEntry>) {
    setRoster((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  }

  function applyBulkPaste() {
    const lines = bulkPaste
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: PlayerRosterEntry[] = lines.map((line, i) => {
      const [rawName = '', rawNum = String(i + 1), rawSize = 'M'] = line
        .split(',')
        .map((s) => s.trim());
      const upperSize = rawSize.toUpperCase() as PlayerRosterEntry['size'];
      return {
        name: rawName,
        number: rawNum,
        size: SIZES.includes(upperSize) ? upperSize : 'M',
      };
    });

    while (parsed.length < (product.moq || 12)) {
      parsed.push({ name: '', number: String(parsed.length + 1), size: 'M' });
    }
    setRoster(parsed);
    setShowBulkModal(false);
    setBulkPaste('');
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'custom-logos');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) setSponsorLogo(data.url);
    } finally {
      setUploadingLogo(false);
    }
  }

  function handleAddToBag() {
    addItem({
      cartItemId: `${product.id}_${Date.now()}`,
      productId: product.id,
      title: product.title,
      image: product.image,
      category: product.category,
      unitPrice,
      basePrice: product.basePrice,
      quantity: qty,
      teamName: teamName.trim() || 'KP Squad',
      fabric,
      collar,
      sponsorLogo,
      playerRoster: roster,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#060608]">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 space-y-10">
        <Link
          href="/#catalog"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-[#ff3b1d] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Image & Specs */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#0c0c10] aspect-square relative">
              <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
              {product.tag && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#ff3b1d] text-slate-950 text-xs font-extrabold uppercase">
                  {product.tag}
                </span>
              )}
            </div>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#ff3b1d]">
                Technical Specifications
              </h3>
              <ul className="space-y-2.5">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Configurator & Roster */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-[#ff3b1d]">
                {product.category} • MOQ {product.moq} Pieces
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white">{product.title}</h1>
              <p className="text-sm text-slate-400 leading-relaxed">{product.description}</p>

              <div className="p-4 rounded-2xl bg-[#ff3b1d]/10 border border-[#ff3b1d]/30 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-3xl font-black text-white">
                    ₹{unitPrice}{' '}
                    <span className="text-sm font-normal text-slate-400">/ piece</span>
                  </div>
                  <div className="text-xs text-[#ff6b52] font-semibold mt-0.5">{tierLabel}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Estimated Kit Total ({qty} pcs)</div>
                  <div className="text-xl font-black text-[#ff3b1d]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            {/* Fabric, Collar, Team & Logo */}
            <div className="p-6 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#ff3b1d]" /> 1. Kit Specifications
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Team / Club Name
                  </label>
                  <input
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Royal Strikers XI"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-[#ff3b1d]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Total Squad Quantity (Min {product.moq})
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustQty(qty - 1)}
                      className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={product.moq || 12}
                      value={qty}
                      onChange={(e) => adjustQty(Number(e.target.value))}
                      className="w-full text-center px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm font-bold text-white"
                    />
                    <button
                      type="button"
                      onClick={() => adjustQty(qty + 1)}
                      className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Fabric Grade
                  </label>
                  <select
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#060608] border border-white/10 text-sm text-white focus:outline-none focus:border-[#ff3b1d]"
                  >
                    {(product.fabrics || ['160 GSM Micro-Dot Dry-Fit', '180 GSM Honeycomb Mesh']).map(
                      (f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Collar Style
                  </label>
                  <select
                    value={collar}
                    onChange={(e) => setCollar(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#060608] border border-white/10 text-sm text-white focus:outline-none focus:border-[#ff3b1d]"
                  >
                    {(product.collars || ['Round Neck', 'V-Neck', 'Chinese Collar', 'Polo Collar']).map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Team / Sponsor Logo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white cursor-pointer">
                    <Upload className="w-4 h-4 text-[#ff3b1d]" />
                    {uploadingLogo ? 'Uploading...' : 'Upload Logo PNG/JPG'}
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  {sponsorLogo && (
                    <img
                      src={sponsorLogo}
                      alt="Uploaded logo"
                      className="w-10 h-10 rounded-lg object-contain bg-white/10 p-1"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Player Roster Builder */}
            <div className="p-6 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#ff3b1d]" /> 2. Player Names, Numbers &amp; Sizes
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(!showBulkModal)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff3b1d]/15 text-[#ff6b52] text-xs font-bold hover:bg-[#ff3b1d]/25 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Bulk CSV Paste
                </button>
              </div>

              {showBulkModal && (
                <div className="p-4 rounded-2xl bg-black/50 border border-[#ff3b1d]/30 space-y-3">
                  <p className="text-xs text-slate-300">
                    Paste one player per line as <code className="text-[#ff3b1d]">Name, Number, Size</code>{' '}
                    (e.g. <code className="text-slate-400">Virat, 18, L</code>):
                  </p>
                  <textarea
                    rows={4}
                    value={bulkPaste}
                    onChange={(e) => setBulkPaste(e.target.value)}
                    placeholder={'Rohit, 45, L\nVirat, 18, M\nBumrah, 93, XL'}
                    className="w-full p-3 rounded-xl bg-[#060608] border border-white/10 text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={applyBulkPaste}
                    className="px-4 py-2 rounded-lg bg-[#ff3b1d] text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Apply Roster
                  </button>
                </div>
              )}

              <div className="max-h-80 overflow-y-auto pr-1 space-y-2">
                {roster.map((player, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <span className="col-span-1 text-[11px] font-bold text-slate-500 text-center">
                      {idx + 1}
                    </span>
                    <input
                      value={player.name}
                      onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                      placeholder={`Player ${idx + 1} Name`}
                      className="col-span-5 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-[#ff3b1d]"
                    />
                    <input
                      value={player.number}
                      onChange={(e) => updatePlayer(idx, { number: e.target.value })}
                      placeholder="#"
                      className="col-span-2 px-2 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white text-center focus:outline-none focus:border-[#ff3b1d]"
                    />
                    <select
                      value={player.size}
                      onChange={(e) =>
                        updatePlayer(idx, { size: e.target.value as PlayerRosterEntry['size'] })
                      }
                      className="col-span-3 px-2 py-2 rounded-lg bg-[#060608] border border-white/10 text-xs text-white"
                    >
                      {SIZES.map((s) => (
                        <option key={s} value={s}>
                          Size {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={roster.length <= (product.moq || 12)}
                      onClick={() => setRoster((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 p-1.5 text-slate-500 hover:text-red-400 disabled:opacity-20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => adjustQty(qty + 1)}
                className="w-full py-2.5 rounded-xl border border-dashed border-white/20 text-xs font-bold text-slate-300 hover:border-[#ff3b1d] hover:text-[#ff3b1d] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Player
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              className={`w-full py-4 rounded-2xl font-black text-base inline-flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
                addedFeedback
                  ? 'bg-emerald-500 text-slate-950 scale-[0.99]'
                  : 'bg-[#ff3b1d] hover:bg-white text-slate-950 shadow-[#ff3b1d]/20'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-5 h-5" /> Added {qty} Jerseys to Kit Bag!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" /> Add {qty} Custom Jerseys to Kit Bag — ₹
                  {subtotal.toLocaleString('en-IN')}
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
