'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Order } from '@/types';
import { ShieldCheck, Lock, CheckCircle2, Printer, ArrowLeft } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const { items, subtotal, gst, grandTotal, advanceDue, clearCart } = useCart();
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    teamName: items[0]?.teamName || '',
    shippingAddress: '',
  });
  const [loading, setLoading] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  async function saveConfirmedOrder(paymentId: string, razorpayOrderId: string) {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        items,
        subtotal,
        gst,
        grandTotal,
        amountPaid: advanceDue,
        paymentId,
        razorpayOrderId,
        paymentStatus: 'Advance Paid',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save order');
    setCompletedOrder(data.order);
    clearCart();
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError('');

    try {
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: advanceDue }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Payment init failed');

      if (orderData.isDemoMode || typeof window.Razorpay === 'undefined') {
        await fetch('/api/razorpay/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isDemo: true }),
        });
        await saveConfirmedOrder(`pay_demo_${Date.now()}`, orderData.order.id);
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: 'INR',
        name: 'KP Sports India',
        description: '50% Production Advance Booking',
        order_id: orderData.order.id,
        prefill: {
          name: form.customerName,
          email: form.customerEmail,
          contact: form.customerPhone,
        },
        theme: { color: '#F59E0B' },
        handler: async (response: Record<string, string>) => {
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.verified) {
            await saveConfirmedOrder(response.razorpay_payment_id, response.razorpay_order_id);
          } else {
            setError('Payment signature verification failed.');
          }
          setLoading(false);
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
      setLoading(false);
    }
  }

  if (completedOrder) {
    return (
      <div className="min-h-screen flex flex-col bg-[#060608]">
        <Navbar />
        <main className="max-w-3xl mx-auto w-full px-4 py-12">
          <div className="rounded-3xl bg-[#0c0c10] border border-emerald-500/30 p-8 space-y-6 print:bg-white print:text-slate-900 print:border-slate-300">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 print:border-slate-300 pb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-emerald-400 print:text-emerald-700 font-bold text-sm mb-2">
                  <CheckCircle2 className="w-5 h-5" /> Booking Confirmed (50% Advance Paid)
                </div>
                <h1 className="text-2xl font-black text-white print:text-slate-900">
                  Tax Invoice / Production Receipt
                </h1>
                <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
                  Order #{completedOrder.orderNumber} • Payment ID: {completedOrder.paymentId}
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="no-print px-4 py-2.5 rounded-xl bg-[#ff3b1d] text-slate-950 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs uppercase text-slate-400 font-bold">Billed To</div>
                <div className="font-bold text-white print:text-slate-900">
                  {completedOrder.customerName}
                </div>
                <div className="text-xs text-slate-400">{completedOrder.customerPhone}</div>
                <div className="text-xs text-slate-400">{completedOrder.customerEmail}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-slate-400 font-bold">Shipping Address</div>
                <div className="text-xs text-slate-300 print:text-slate-700 mt-1">
                  {completedOrder.shippingAddress}
                </div>
              </div>
            </div>

            <div className="border-t border-b border-white/10 print:border-slate-300 py-4 space-y-2 text-sm">
              {completedOrder.items.map((it) => (
                <div key={it.cartItemId} className="flex justify-between">
                  <span>
                    {it.title} ({it.quantity} pcs) — {it.teamName}
                  </span>
                  <span className="font-bold">
                    ₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>₹{completedOrder.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>GST (18%)</span>
                <span>₹{completedOrder.gst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold text-white print:text-slate-900">
                <span>Grand Total</span>
                <span>₹{completedOrder.grandTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-black text-emerald-400 print:text-emerald-700 pt-2">
                <span>50% Advance Paid</span>
                <span>₹{completedOrder.amountPaid.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#ff3b1d] print:text-amber-700 font-bold">
                <span>Balance Due Before Dispatch</span>
                <span>₹{completedOrder.balanceDue.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Link
              href="/"
              className="no-print inline-flex items-center gap-2 text-sm font-bold text-[#ff3b1d] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Storefront
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#060608]">
      <Navbar />
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-black text-white mb-8">Secure 50% Advance Checkout</h1>

        {items.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[#0c0c10] border border-white/10 text-center space-y-4">
            <p className="text-slate-300 font-semibold">Your kit bag is currently empty.</p>
            <Link
              href="/#catalog"
              className="inline-block px-6 py-3 rounded-xl bg-[#ff3b1d] text-slate-950 font-bold text-sm"
            >
              Browse Jerseys
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCheckout}
              className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-5"
            >
              <h2 className="text-lg font-bold text-white">Shipping &amp; Billing Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Full Name *"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
                <input
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="Phone / WhatsApp *"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="Email Address *"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
                <input
                  value={form.teamName}
                  onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                  placeholder="Team / Organization Name"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <textarea
                required
                rows={3}
                value={form.shippingAddress}
                onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                placeholder="Complete Delivery Address with Pincode *"
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />

              {error && <p className="text-xs text-red-400 font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-[#ff3b1d] hover:bg-white text-slate-950 font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {loading
                  ? 'Processing Razorpay...'
                  : `Pay 50% Advance ₹${advanceDue.toLocaleString('en-IN')}`}
              </button>
              <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> 256-bit Encrypted Razorpay
                Checkout
              </p>
            </form>

            <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-4">
              <h2 className="text-lg font-bold text-white">Order Summary</h2>
              <div className="space-y-3 border-b border-white/10 pb-4">
                {items.map((item) => (
                  <div key={item.cartItemId} className="flex justify-between text-xs">
                    <div>
                      <div className="font-bold text-white">
                        {item.title} × {item.quantity}
                      </div>
                      <div className="text-slate-400">
                        {item.teamName} • {item.collar}
                      </div>
                    </div>
                    <div className="font-bold text-white">
                      ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (18%)</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-bold text-white pt-1">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#ff3b1d]/10 border border-[#ff3b1d]/30 flex justify-between font-black text-[#ff3b1d] mt-2">
                  <span>50% Advance Payable Now</span>
                  <span>₹{advanceDue.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
