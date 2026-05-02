import { NextResponse } from 'next/server'
import { orderQueries } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') ?? undefined
    const orders = orderQueries.getAll(status)
    return NextResponse.json({ success: true, data: orders })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { items, ...orderData } = body

    if (!items?.length) {
      return NextResponse.json({ success: false, error: 'items is required' }, { status: 400 })
    }

    const orderId = orderQueries.create(orderData)
    orderQueries.addItems(orderId, items)

    const order = orderQueries.getById(orderId)
    return NextResponse.json({ success: true, data: order }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
