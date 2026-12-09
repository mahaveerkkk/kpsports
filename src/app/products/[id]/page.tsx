import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import { getProduct } from '@/lib/data-service';

async function ProductLoader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductDetailClient product={product} />;
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-sm text-slate-400">
          Loading Kit Configurator...
        </div>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  );
}
