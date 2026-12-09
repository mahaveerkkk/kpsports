import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createProduct, listProducts } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get('all') === '1';
    const products = await listProducts(includeInactive);
    return NextResponse.json({
      products,
      backendMode: isSupabaseConfigured() ? 'supabase' : 'local-fallback',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load products' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const product = await createProduct({
      title: body.title,
      category: body.category,
      basePrice: Number(body.basePrice),
      moq: Number(body.moq || 12),
      rating: Number(body.rating || 5),
      tag: body.tag || '',
      image: body.image,
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      description: body.description,
      features: Array.isArray(body.features) ? body.features : [],
      fabrics: Array.isArray(body.fabrics) ? body.fabrics : undefined,
      collars: Array.isArray(body.collars) ? body.collars : undefined,
      isFeatured: Boolean(body.isFeatured),
      isActive: body.isActive !== false,
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create product' },
      { status: 400 }
    );
  }
}
