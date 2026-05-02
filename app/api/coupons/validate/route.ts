import { NextResponse } from 'next/server'
import { couponQueries } from '@/lib/queries'

export async function POST(req: Request) {
  try {
    const { code, amount_paise } = await req.json()
    if (!code) return NextResponse.json({ valid: false, message: 'Coupon code is required.' }, { status: 400 })
    const result = couponQueries.validate(code, amount_paise ?? 0)
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ valid: false, message: String(error) }, { status: 500 })
  }
}
