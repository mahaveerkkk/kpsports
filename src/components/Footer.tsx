import Link from 'next/link';
import { MessageCircle, ShieldCheck, Truck, Award } from 'lucide-react';

export default function Footer({ whatsappNumber = '919756293395' }: { whatsappNumber?: string }) {
  return (
    <footer className="no-print border-t border-white/10 bg-[#050507] pt-16 pb-24 md:pb-10 px-4 sm:px-6 mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-2 space-y-4">
            <div className="font-display text-3xl font-extrabold tracking-tight text-white uppercase">
              KP<span className="text-[#c8ff00]">SPORTS</span>
            </div>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Precision-engineered sublimated cricket, football, corporate polo, and performance
              activewear. Built for elite clubs, academies, and tournaments across India.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <Award className="w-3.5 h-3.5 text-[#c8ff00]" /> Fade-Free Ink
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <Truck className="w-3.5 h-3.5 text-[#c8ff00]" /> 7–10 Day Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#c8ff00]" /> Razorpay Verified
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#c8ff00] mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li><Link href="/#catalog" className="hover:text-white transition-colors">2026 Collection</Link></li>
              <li><Link href="/studio" className="hover:text-white transition-colors">2D Design Studio</Link></li>
              <li><Link href="/#inquiry" className="hover:text-white transition-colors">Bulk Order Quote</Link></li>
              <li><Link href="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              <li><Link href="/track" className="hover:text-white transition-colors">Track Order</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#c8ff00] mb-4">
              Production Desk
            </h4>
            <p className="text-sm text-zinc-400 mb-4">
              Custom mockups, fabric samples, and urgent league deliveries.
            </p>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#c8ff00] hover:bg-white text-zinc-950 font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Support
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
          <p>© 2026 KP Sports India. All rights reserved.</p>
          <p>MOQ 12 Pieces • 50% Advance Production Policy • GST Billing</p>
        </div>
      </div>
    </footer>
  );
}
