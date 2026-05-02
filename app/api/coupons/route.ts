import { NextResponse } from 'next/server'
import { couponQueries } from '@/lib/queries'

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: couponQueries.getAll() })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { code, discount_type, discount_value, min_order_value, max_discount, usage_limit, is_active, expires_at } = body

    if (!code || !discount_type || !discount_value) {
      return NextResponse.json({ success: false, error: 'code, discount_type, discount_value are required' }, { status: 400 })
    }

    couponQueries.create({
      code: code.toUpperCase(), discount_type, discount_value,
      min_order_value: min_order_value ?? 0,
      max_discount: max_discount ?? null,
      usage_limit: usage_limit ?? null,
      is_active: is_active ?? 1,
      expires_at: expires_at ?? null,
    })

    return NextResponse.json({ success: true, data: couponQueries.getByCode(code) }, { status: 201 })
  } catch (error) {
    const msg = String(error)
    if (msg.includes('UNIQUE')) return NextResponse.json({ success: false, error: 'Coupon code already exists.' }, { status: 409 })
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
