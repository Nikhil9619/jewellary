import { NextResponse } from 'next/server'
import { productQueries, categoryQueries } from '@/lib/queries'

interface Ctx { params: { id: string } }

export async function GET(_: Request, { params }: Ctx) {
  const product = productQueries.getById(Number(params.id))
  if (!product) return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: product })
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const body = await req.json()
    if (body.price && body.mrp && body.price >= body.mrp) {
      return NextResponse.json({ success: false, error: 'price must be less than mrp' }, { status: 400 })
    }
    
    const updateData = { ...body }
    if (updateData.category) {
      const catRecord = categoryQueries.getByName(updateData.category)
      if (!catRecord) {
        return NextResponse.json({ success: false, error: `Invalid category: ${updateData.category}` }, { status: 400 })
      }
      updateData.category_id = catRecord.id
      delete updateData.category
    }

    if (updateData.images !== undefined) {
      if (Array.isArray(updateData.images)) {
        productQueries.setImages(Number(params.id), updateData.images)
      }
      delete updateData.images
    }

    productQueries.update(Number(params.id), updateData)
    return NextResponse.json({ success: true, data: productQueries.getById(Number(params.id)) })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  productQueries.delete(Number(params.id))
  return NextResponse.json({ success: true, message: 'Product deleted' })
}
