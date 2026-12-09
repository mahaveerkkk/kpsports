import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, isDemo } = await req.json();
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (isDemo || !keySecret) {
      return NextResponse.json({ verified: true, mode: 'demo' });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto.createHmac('sha256', keySecret).update(body).digest('hex');

    if (expectedSignature === razorpay_signature) {
      return NextResponse.json({ verified: true, mode: 'live' });
    }

    return NextResponse.json({ verified: false, error: 'Invalid payment signature' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { verified: false, error: err instanceof Error ? err.message : 'Verification failed' },
      { status: 500 }
    );
  }
}
