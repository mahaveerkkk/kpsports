import type { Metadata } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { CartProvider } from '@/context/CartContext';

const barlow = Barlow_Condensed({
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
  title: 'KP SPORTS — Pro-Grade Custom Teamwear & Sublimation Studio',
  description:
    'Engineered custom cricket, football, polo & athletic teamwear. Architectural fit, fade-free sublimation, MOQ 12 pieces.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${jakarta.variable} dark`}>
      <body className="min-h-screen bg-[#09090b] text-zinc-100 antialiased selection:bg-[#c8ff00] selection:text-zinc-950 font-sans">
        <CartProvider>{children}</CartProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
