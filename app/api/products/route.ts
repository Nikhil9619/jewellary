import { NextResponse } from 'next/server'
import { productQueries, categoryQueries } from '@/lib/queries'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const filters = {
      is_active:   searchParams.has('all') ? undefined : 1,
      is_featured: searchParams.get('featured') === '1' ? 1 : undefined,
      category_id: searchParams.get('category_id') ? Number(searchParams.get('category_id')) : undefined,
      search:      searchParams.get('search') ?? undefined,
    }
    const products = productQueries.getAll(filters)
    return NextResponse.json({ success: true, data: products })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, description, price, mrp, category, material, weight_grams, occasion, stock, is_featured, is_active, images } = body

    if (!name || !price || !mrp || !category) {
      return NextResponse.json({ success: false, error: 'name, price, mrp, category are required' }, { status: 400 })
    }
    if (price >= mrp) {
      return NextResponse.json({ success: false, error: 'price must be less than mrp' }, { status: 400 })
    }

    const catRecord = categoryQueries.getByName(category)
    if (!catRecord) {
      return NextResponse.json({ success: false, error: `Invalid category: ${category}` }, { status: 400 })
    }

    const id = productQueries.create({
      name, description: description ?? null, price, mrp, category_id: catRecord.id,
      material: material ?? null, weight_grams: weight_grams ?? null,
      occasion: occasion ?? null, stock: stock ?? 0,
      is_featured: is_featured ?? 0, is_active: is_active ?? 1,
    })

    if (Array.isArray(images) && images.length > 0) {
      productQueries.setImages(id, images)
    }

    const product = productQueries.getById(id)
    return NextResponse.json({ success: true, data: product }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
