import Link from 'next/link';
import { MessageCircle, ShieldCheck, Truck, Award } from 'lucide-react';

export default function Footer({ whatsappNumber = '919756293395' }: { whatsappNumber?: string }) {
  return (
    <footer className="no-print border-t border-white/10 bg-[#040406] pt-16 pb-24 md:pb-10 px-4 sm:px-6 mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-2 space-y-4">
            <div className="font-display text-3xl font-extrabold tracking-tight text-white uppercase">
              KP<span className="text-[#ff3b1d]">.</span>SPORTS
            </div>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Bespoke sublimated cricket, football, corporate polo, and performance activewear.
              Engineered in India for clubs, academies, and championship leagues.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <Award className="w-3.5 h-3.5 text-[#ff3b1d]" /> Fade-Free Ink
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <Truck className="w-3.5 h-3.5 text-[#ff3b1d]" /> 7–10 Day Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#ff3b1d]" /> Razorpay Verified
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff3b1d] mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li><Link href="/#catalog" className="hover:text-white transition-colors">Kit Archive</Link></li>
              <li><Link href="/studio" className="hover:text-white transition-colors">2D Design Studio</Link></li>
              <li><Link href="/#estimator" className="hover:text-white transition-colors">Quote Estimator</Link></li>
              <li><Link href="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              <li><Link href="/track" className="hover:text-white transition-colors">Track Order</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff3b1d] mb-4">
              Atelier Desk
            </h4>
            <p className="text-sm text-zinc-400 mb-4">
              Custom mockups, fabric samples, and urgent league deliveries.
            </p>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#ff3b1d] hover:bg-white hover:text-zinc-950 text-white font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Support
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
          <p>© 2026 KP Sports Atelier India. All rights reserved.</p>
          <p>MOQ 12 Pieces • 50% Advance Production Policy • GST Billing</p>
        </div>
      </div>
    </footer>
  );
}
