import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { INITIAL_PRODUCTS } from '@/lib/catalog-data';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase environment variables are not configured yet.' },
      { status: 400 }
    );
  }

  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: 'Supabase client error' }, { status: 500 });

  const rows = INITIAL_PRODUCTS.map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    base_price: p.basePrice,
    moq: p.moq,
    rating: p.rating,
    tag: p.tag,
    image_url: p.image,
    description: p.description,
    features: p.features,
    fabrics: p.fabrics || [],
    collars: p.collars || [],
    is_featured: Boolean(p.isFeatured),
    is_active: true,
  }));

  const { error } = await sb.from('products').upsert(rows, { onConflict: 'slug' });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true, seeded: rows.length });
}
