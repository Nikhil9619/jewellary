import { NextResponse } from 'next/server'
import { couponQueries } from '@/lib/queries'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    couponQueries.toggleActive(Number(params.id))
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  couponQueries.delete(Number(params.id))
  return NextResponse.json({ success: true })
}
