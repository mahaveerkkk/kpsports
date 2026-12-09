import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const bucket = (formData.get('bucket') as string) || 'product-images';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (bucket === 'product-images' && !(await verifyAdminRequest(req))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = path.extname(file.name) || '.png';
    const fileName = `${bucket === 'custom-logos' ? 'logo' : 'prod'}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`;

    // 1. Upload to Supabase Storage if configured
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.storage.from(bucket).upload(fileName, buffer, {
          contentType: file.type || 'image/png',
          upsert: false,
        });
        if (!error) {
          const { data: pub } = sb.storage.from(bucket).getPublicUrl(fileName);
          return NextResponse.json({ url: pub.publicUrl, storage: 'supabase' });
        }
      }
    }

    // 2. Local fallback in public/uploads/
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({ url: `/uploads/${fileName}`, storage: 'local' });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
