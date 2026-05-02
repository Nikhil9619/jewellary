import { NextResponse } from 'next/server'
import { orderQueries } from '@/lib/queries'
import { productQueries } from '@/lib/queries'

export async function GET() {
  try {
    const orderStats   = orderQueries.getStats()
    const productStats = productQueries.getStats()
    const recentOrders = orderQueries.getAll().slice(0, 10)
    return NextResponse.json({
      success: true,
      data: { orderStats, productStats, recentOrders },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
