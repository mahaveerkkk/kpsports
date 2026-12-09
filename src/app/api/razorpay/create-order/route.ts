import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json();
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (!keyId || !keySecret) {
      return NextResponse.json({
        isDemoMode: true,
        keyId: 'rzp_test_demo_kpsports',
        order: {
          id: `order_demo_${Date.now()}`,
          amount: Math.round(Number(amount) * 100),
          currency: 'INR',
        },
      });
    }

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await rzp.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency: 'INR',
      receipt: `kps_${Date.now()}`,
    });

    return NextResponse.json({ isDemoMode: false, keyId, order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create Razorpay order' },
      { status: 500 }
    );
  }
}
