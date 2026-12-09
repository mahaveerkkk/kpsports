import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createInquiry, listInquiries } from '@/lib/data-service';

export async function GET(req: NextRequest) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const inquiries = await listInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const inquiry = await createInquiry({
      name: body.name,
      email: body.email || '',
      phone: body.phone,
      category: body.category,
      quantity: Number(body.quantity || 12),
      message: body.message || '',
    });
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit inquiry' },
      { status: 400 }
    );
  }
}
