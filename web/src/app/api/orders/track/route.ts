import { NextRequest, NextResponse } from 'next/server';
import { listOrders } from '@/lib/data-service';

export async function GET(req: NextRequest) {
  const orderNumber = (req.nextUrl.searchParams.get('orderNumber') || '').trim().toUpperCase();
  const phone = (req.nextUrl.searchParams.get('phone') || '').replace(/\D/g, '');

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { error: 'Order number and phone number are required.' },
      { status: 400 }
    );
  }

  const orders = await listOrders();
  const match = orders.find(
    (o) =>
      o.orderNumber.toUpperCase() === orderNumber &&
      o.customerPhone.replace(/\D/g, '').endsWith(phone.slice(-10))
  );

  if (!match) {
    return NextResponse.json(
      { error: 'No matching order found. Please verify Order # and Phone.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: match.orderNumber,
      teamName: match.teamName,
      customerName: match.customerName,
      productionStatus: match.productionStatus,
      paymentStatus: match.paymentStatus,
      grandTotal: match.grandTotal,
      amountPaid: match.amountPaid,
      balanceDue: match.balanceDue,
      createdAt: match.createdAt,
      items: match.items.map((i) => ({
        title: i.title,
        quantity: i.quantity,
        fabric: i.fabric,
        collar: i.collar,
      })),
    },
  });
}
