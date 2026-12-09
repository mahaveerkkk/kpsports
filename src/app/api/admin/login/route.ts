import { NextRequest, NextResponse } from 'next/server';
import { createAdminToken } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();

    const expectedEmail = (process.env.ADMIN_EMAIL || 'creativemanoj01@gmail.com').toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || 'Manoj0123';

    if (cleanEmail === expectedEmail && password === expectedPassword) {
      return NextResponse.json({
        success: true,
        token: createAdminToken(),
        user: { email: expectedEmail },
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
