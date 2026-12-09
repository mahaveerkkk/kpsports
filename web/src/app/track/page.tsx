'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ProductionStatus } from '@/types';
import { PackageSearch, CheckCircle2, Clock, Printer, ShieldCheck, Truck, Award } from 'lucide-react';

const STAGES: { status: ProductionStatus; label: string; icon: React.ElementType }[] = [
  { status: 'Pending', label: 'Order Received', icon: Clock },
  { status: 'Design Approved', label: 'Mockup Approved', icon: CheckCircle2 },
  { status: 'In Printing', label: 'Sublimation Print', icon: Printer },
  { status: 'Quality Check', label: 'QC & Stitching', icon: ShieldCheck },
  { status: 'Shipped', label: 'Dispatched', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: Award },
];

interface TrackedOrder {
  orderNumber: string;
  teamName?: string;
  customerName: string;
  productionStatus: ProductionStatus;
  paymentStatus: string;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  createdAt: string;
  items: { title: string; quantity: number; fabric: string; collar: string }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found');
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = order ? STAGES.findIndex((s) => s.status === order.productionStatus) : -1;

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b]">
      <Navbar />
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-14 space-y-10 flex-1">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-[#c8ff00] text-[11px] font-extrabold uppercase tracking-widest">
            <PackageSearch className="w-3.5 h-3.5" /> Live Production Tracker
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
            Track Your Squad Order
          </h1>
          <p className="text-sm text-zinc-400">
            Enter your Order ID (e.g. <code className="text-[#c8ff00]">KPS-123456-789</code>) and
            registered WhatsApp/Phone number.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="p-6 rounded-3xl bg-[#111114] border border-white/10 grid sm:grid-cols-3 gap-4"
        >
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order # (KPS-...)"
            className="px-4 py-3.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white uppercase"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Registered Phone"
            className="px-4 py-3.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="py-3.5 rounded-xl bg-[#c8ff00] hover:bg-white text-zinc-950 font-black text-xs uppercase tracking-widest cursor-pointer"
          >
            {loading ? 'Searching...' : 'Track Status'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-center text-xs font-bold text-red-400">
            {error}
          </div>
        )}

        {order && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 sm:p-8 rounded-3xl bg-[#111114] border border-white/10 space-y-8"
          >
            <div className="flex flex-wrap justify-between items-start gap-4 border-b border-white/10 pb-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#c8ff00]">
                  {order.orderNumber}
                </div>
                <h2 className="text-2xl font-black text-white mt-1">
                  {order.teamName || order.customerName}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">Payment Status: {order.paymentStatus}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-400">Balance Due on Dispatch</div>
                <div className="font-display text-3xl font-extrabold text-[#c8ff00]">
                  ₹{order.balanceDue.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {order.productionStatus === 'Cancelled' ? (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm font-bold text-red-400">
                This order has been cancelled. Contact support for assistance.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {STAGES.map((stage, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div
                      key={stage.status}
                      className={`p-3.5 rounded-2xl border text-center space-y-2 ${
                        done
                          ? 'bg-[#c8ff00]/10 border-[#c8ff00]/60 text-white'
                          : 'bg-black/30 border-white/10 text-zinc-500'
                      }`}
                    >
                      <stage.icon
                        className={`w-5 h-5 mx-auto ${done ? 'text-[#c8ff00]' : 'text-zinc-600'}`}
                      />
                      <div className="text-[11px] font-bold leading-tight">{stage.label}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Configured Kits
              </div>
              {order.items.map((it, i) => (
                <div key={i} className="flex justify-between text-sm text-zinc-200">
                  <span>
                    {it.title} ({it.fabric}, {it.collar})
                  </span>
                  <span className="font-bold text-[#c8ff00]">{it.quantity} pcs</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
}
