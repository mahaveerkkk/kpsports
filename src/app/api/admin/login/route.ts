import { NextRequest, NextResponse } from 'next/server';
import { createFallbackAdminToken } from '@/lib/admin-auth';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();

    // 1. Try Supabase Auth if configured
    if (cleanEmail && isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (!error && data.session) {
          return NextResponse.json({
            success: true,
            token: data.session.access_token,
            user: { email: data.user.email },
            mode: 'supabase',
          });
        }
      }
    }

    // 2. Enforce exact Admin Email & Password
    const expectedEmail = (process.env.ADMIN_EMAIL || 'creativemanoj01@gmail.com').toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || 'Manoj0123';

    if (cleanEmail === expectedEmail && password === expectedPassword) {
      return NextResponse.json({
        success: true,
        token: createFallbackAdminToken(),
        user: { email: expectedEmail },
        mode: isSupabaseConfigured() ? 'supabase-fallback' : 'local',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid admin email or password.' },
      { status: 401 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Login error' },
      { status: 500 }
    );
  }
}
