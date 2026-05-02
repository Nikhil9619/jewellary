import { initializeDatabase } from '@/lib/schema'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    initializeDatabase()
    return NextResponse.json({
      success: true,
      message: 'Jewelova database initialized successfully.',
      tables: [
        'users', 'categories', 'products', 'product_images',
        'addresses', 'orders', 'order_items', 'coupons',
        'reviews', 'wishlist', 'cart'
      ]
    })
  } catch (error) {
    console.error('DB init error:', error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
