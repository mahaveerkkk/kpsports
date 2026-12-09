'use client';

import React, { useEffect, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { Palette, Download, ShoppingBag, RotateCw, Upload, Type } from 'lucide-react';

const PRESET_COLORS = ['#0f172a', '#1e3a8a', '#b91c1c', '#047857', '#7c3aed', '#f59e0b', '#f8fafc'];
const ACCENT_COLORS = ['#f59e0b', '#38bdf8', '#f43f5e', '#22c55e', '#ffffff', '#0f172a'];

export default function StudioPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { addItem } = useCart();

  const [view, setView] = useState<'front' | 'back'>('front');
  const [baseColor, setBaseColor] = useState('#0f172a');
  const [accentColor, setAccentColor] = useState('#f59e0b');
  const [teamText, setTeamText] = useState('KP STRIKERS');
  const [playerNum, setPlayerNum] = useState('18');
  const [textColor, setTextColor] = useState('#ffffff');
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [qty, setQty] = useState(12);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, w, h);

    // Draw Jersey Silhouette
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(155, 65);
    ctx.lineTo(285, 65);
    ctx.lineTo(385, 130);
    ctx.lineTo(355, 225);
    ctx.lineTo(310, 195);
    ctx.lineTo(310, 415);
    ctx.lineTo(130, 415);
    ctx.lineTo(130, 195);
    ctx.lineTo(85, 225);
    ctx.lineTo(55, 130);
    ctx.closePath();
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.stroke();

    // Clip to jersey for sublimation stripes
    ctx.clip();
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(110, 260);
    ctx.lineTo(330, 180);
    ctx.lineTo(330, 220);
    ctx.lineTo(110, 300);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Collar
    ctx.beginPath();
    ctx.arc(220, 65, 42, 0, Math.PI);
    ctx.fillStyle = '#060608';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = accentColor;
    ctx.stroke();
    ctx.restore();

    // Front or Back Graphics
    ctx.textAlign = 'center';
    ctx.fillStyle = textColor;

    if (view === 'front') {
      if (logoImg) {
        ctx.drawImage(logoImg, 185, 125, 70, 70);
      }
      ctx.font = '900 24px Outfit, sans-serif';
      ctx.fillText(teamText.toUpperCase(), 220, logoImg ? 235 : 195);
      ctx.font = '800 48px Outfit, sans-serif';
      ctx.fillText(playerNum, 220, 310);
    } else {
      ctx.font = '800 22px Outfit, sans-serif';
      ctx.fillText(teamText.toUpperCase(), 220, 155);
      ctx.font = '900 96px Outfit, sans-serif';
      ctx.fillText(playerNum, 220, 275);
    }
  }, [view, baseColor, accentColor, teamText, playerNum, textColor, logoImg]);

  function handleLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setLogoImg(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function downloadMockup() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `kp-sports-${teamText.toLowerCase().replace(/\s+/g, '-')}-${view}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function addCustomToCart() {
    const preview = canvasRef.current?.toDataURL('image/png');
    const safeQty = Math.max(12, qty);
    addItem({
      cartItemId: `studio_${Date.now()}`,
      productId: 'studio-custom',
      title: `Studio Custom Jersey (${teamText})`,
      image: preview || '/assets/kp_sports_logo.jpeg',
      customDesignPreview: preview,
      category: 'cricket',
      unitPrice: 349,
      basePrice: 349,
      quantity: safeQty,
      teamName: teamText,
      fabric: '180 GSM Honeycomb Mesh',
      collar: 'Custom Studio Collar',
      playerRoster: Array.from({ length: safeQty }, (_, i) => ({
        name: `Player ${i + 1}`,
        number: String(i + 1),
        size: 'M',
      })),
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#060608]">
      <Navbar />
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff3b1d]">
              Interactive Mockup Creator
            </span>
            <h1 className="text-3xl font-black text-white flex items-center gap-2 mt-1">
              <Palette className="w-7 h-7 text-[#ff3b1d]" /> KP 2D Jersey Design Studio
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView(view === 'front' ? 'back' : 'front')}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 text-[#ff3b1d]" /> Switch to{' '}
              {view === 'front' ? 'Back' : 'Front'} View
            </button>
            <button
              onClick={downloadMockup}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#ff3b1d]" /> Export PNG
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-3xl bg-[#0c0c10] border border-white/10 p-6 flex justify-center">
            <canvas
              ref={canvasRef}
              width={440}
              height={460}
              className="max-w-full rounded-2xl border border-white/5"
            />
          </div>

          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Base Fabric Color
              </label>
              <div className="flex flex-wrap gap-2.5">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setBaseColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                      baseColor === c ? 'border-amber-400 scale-110' : 'border-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Sublimation Stripe &amp; Collar Accent
              </label>
              <div className="flex flex-wrap gap-2.5">
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAccentColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                      accentColor === c ? 'border-amber-400 scale-110' : 'border-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">
                  <Type className="w-3.5 h-3.5 inline mr-1" /> Team / Player Name
                </label>
                <input
                  value={teamText}
                  onChange={(e) => setTeamText(e.target.value)}
                  maxLength={18}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">
                  Jersey Number
                </label>
                <input
                  value={playerNum}
                  onChange={(e) => setPlayerNum(e.target.value)}
                  maxLength={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">
                  Font Color
                </label>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-10 rounded-xl bg-black/40 border border-white/10 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">
                  Team Crest / Logo
                </label>
                <label className="w-full h-10 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#ff3b1d]" /> Upload Crest
                  <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                Order Quantity (MOQ 12)
              </label>
              <input
                type="number"
                min={12}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
            </div>

            <button
              onClick={addCustomToCart}
              className="w-full py-4 rounded-2xl bg-[#ff3b1d] hover:bg-white text-slate-950 font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" /> Add Custom Studio Kit ({Math.max(12, qty)} pcs)
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
