import crypto from 'crypto';
import { NextRequest } from 'next/server';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'creativemanoj01@gmail.com';
const SESSION_SECRET = process.env.ADMIN_PASSWORD || 'Manoj0123';

export function createAdminToken(): string {
  return crypto
    .createHmac('sha256', `${ADMIN_EMAIL}:${SESSION_SECRET}`)
    .update('kpsports-admin-v2')
    .digest('hex');
}

export async function verifyAdminRequest(req: NextRequest): Promise<boolean> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  return token === createAdminToken();
}
