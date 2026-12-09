import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { updateInquiry } from '@/lib/data-service';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  const patch = await req.json();
  const updated = await updateInquiry(id, patch);
  if (!updated) return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  return NextResponse.json({ inquiry: updated });
}
