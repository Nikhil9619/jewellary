import { NextResponse } from 'next/server'
import { orderQueries } from '@/lib/queries'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId, cartItems, amount } = await req.json()

    // 1. Verify HMAC signature
    const secret = process.env.RAZORPAY_KEY_SECRET ?? ''
    const body   = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')

    if (secret && expected !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
    }

    // 2. Create order in SQLite
    const newOrderId = orderQueries.create({
      total_amount:    Math.round(amount * 100),
      discount_amount: 0,
      delivery_charge: 0,
      final_amount:    Math.round(amount * 100),
      payment_method:  'upi',
      razorpay_order_id,
    })

    // 3. Add items
    if (cartItems?.length) {
      orderQueries.addItems(newOrderId, cartItems.map((item: { name: string; price: number; qty: number; id?: number }) => ({
        product_id: item.id ?? null,
        name:       item.name,
        price:      item.price * 100,  // to paise
        quantity:   item.qty ?? 1,
      })))
    }

    // 4. Mark as paid
    orderQueries.updatePayment(newOrderId, 'paid', razorpay_payment_id)

    return NextResponse.json({ success: true, orderId: newOrderId })
  } catch (err) {
    console.error('Payment verification error:', err)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
