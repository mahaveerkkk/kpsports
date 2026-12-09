import { Suspense } from 'react';
import { connection } from 'next/server';
import StorefrontClient from '@/components/StorefrontClient';
import { getStoreSettings, listProducts } from '@/lib/data-service';

async function StorefrontLoader() {
  await connection();
  const [products, settings] = await Promise.all([listProducts(false), getStoreSettings()]);
  return <StorefrontClient initialProducts={products} settings={settings} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-sm text-slate-400">
          Loading KP Sports Catalog...
        </div>
      }
    >
      <StorefrontLoader />
    </Suspense>
  );
}
