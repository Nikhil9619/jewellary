import { NextResponse } from 'next/server'
import { orderQueries } from '@/lib/queries'

interface Ctx { params: { id: string } }

const VALID_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled']

export async function GET(_: Request, { params }: Ctx) {
  const order = orderQueries.getById(Number(params.id))
  if (!order) return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: order })
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { order_status } = await req.json()
    if (!VALID_STATUSES.includes(order_status)) {
      return NextResponse.json({ success: false, error: `Invalid status. Valid: ${VALID_STATUSES.join(', ')}` }, { status: 400 })
    }
    orderQueries.updateStatus(Number(params.id), order_status)
    return NextResponse.json({ success: true, data: orderQueries.getById(Number(params.id)) })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
