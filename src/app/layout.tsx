import type { Metadata } from 'next';
import { Syne, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import MagneticCursor from '@/components/MagneticCursor';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'KP SPORTS — Bespoke Athletic Atelier & Custom Teamwear',
  description:
    'Bespoke sublimated cricket, football, polo & athletic teamwear. Engineered in India. MOQ 12 pieces.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${jakarta.variable} dark`}>
      <body className="min-h-screen bg-[#060608] text-zinc-100 antialiased selection:bg-[#ff3b1d] selection:text-white font-sans">
        <MagneticCursor />
        <CartProvider>{children}</CartProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
