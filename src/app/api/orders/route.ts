import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createOrder, listOrders } from '@/lib/data-service';

export async function GET(req: NextRequest) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderNumber = `KPS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const order = await createOrder({
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      teamName: body.teamName || '',
      shippingAddress: body.shippingAddress,
      items: body.items || [],
      subtotal: Number(body.subtotal),
      gst: Number(body.gst),
      grandTotal: Number(body.grandTotal),
      amountPaid: Number(body.amountPaid),
      balanceDue: Number(body.grandTotal) - Number(body.amountPaid),
      paymentId: body.paymentId || `pay_demo_${Date.now()}`,
      razorpayOrderId: body.razorpayOrderId || '',
      paymentStatus: body.paymentStatus || 'Advance Paid',
      productionStatus: 'Pending',
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create order' },
      { status: 400 }
    );
  }
}
