import { NextResponse } from 'next/server'
import { initializeDatabase } from '@/lib/schema'
import db from '@/lib/db'

const CATEGORIES = [
  { name: 'Earrings',   slug: 'earrings'   },
  { name: 'Necklaces',  slug: 'necklaces'  },
  { name: 'Rings',      slug: 'rings'      },
  { name: 'Bangles',    slug: 'bangles'    },
  { name: 'Bracelets',  slug: 'bracelets'  },
  { name: 'Anklets',    slug: 'anklets'    },
]

// Prices in paise (₹1 = 100 paise)
const PRODUCTS = [
  { name: 'Kundan Temple Drop Earrings',  description: 'Exquisitely crafted Kundan earrings inspired by traditional Rajasthani temple jewellery.',   category: 'Earrings',  price: 39900,  mrp: 79900,  material: 'Brass with Gold Plating', weight_grams: 12, occasion: 'Wedding, Festive', stock: 24, is_featured: 1 },
  { name: 'Gold-plated Layered Chain',    description: 'Elegant layered necklace with delicate gold-plated links, perfect for everyday wear.',         category: 'Necklaces', price: 54900,  mrp: 99900,  material: 'Brass with Gold Plating', weight_grams: 18, occasion: 'Casual, Party',    stock: 12, is_featured: 1 },
  { name: 'Temple Jhumka Set',            description: 'Classic temple-style jhumkas with intricate meenakari detailing.',                              category: 'Earrings',  price: 29900,  mrp: 59900,  material: 'Brass, Meenakari',        weight_grams: 15, occasion: 'Festive, Puja',    stock: 4,  is_featured: 1 },
  { name: 'Pearl Stud Earrings',          description: 'Delicate faux-pearl studs set in silver-toned metal for a clean, classic look.',               category: 'Earrings',  price: 19900,  mrp: 34900,  material: 'Alloy, Faux Pearl',       weight_grams: 5,  occasion: 'Daily, Office',    stock: 31, is_featured: 1 },
  { name: 'Oxidised Silver Bangle',       description: 'Hand-crafted oxidised bangle with tribal motifs, perfect for boho ethnic styling.',            category: 'Bangles',   price: 34900,  mrp: 64900,  material: 'Oxidised Silver',         weight_grams: 22, occasion: 'Casual, Festive',  stock: 2,  is_featured: 0 },
  { name: 'Meenakari Finger Ring',        description: 'Vibrant meenakari ring in floral pattern with adjustable band.',                              category: 'Rings',     price: 14900,  mrp: 29900,  material: 'Brass, Enamel',           weight_grams: 6,  occasion: 'Daily, Festive',   stock: 18, is_featured: 1 },
  { name: 'Boho Layered Anklet',          description: 'Trendy multi-strand anklet with tiny charms and beads.',                                       category: 'Anklets',   price: 24900,  mrp: 44900,  material: 'Alloy, Beads',            weight_grams: 8,  occasion: 'Casual, Beach',    stock: 0,  is_featured: 0 },
  { name: 'Emerald Pendant Necklace',     description: 'Stunning faux-emerald pendant on a delicate gold chain.',                                      category: 'Necklaces', price: 59900,  mrp: 119900, material: 'Brass, Faux Stone',       weight_grams: 14, occasion: 'Party, Wedding',   stock: 9,  is_featured: 1 },
  { name: 'Twisted Gold Bracelet',        description: 'Minimalist twisted bangle in gold-plated brass, stackable design.',                            category: 'Bracelets', price: 32900,  mrp: 59900,  material: 'Brass with Gold Plating', weight_grams: 16, occasion: 'Daily, Casual',    stock: 15, is_featured: 0 },
  { name: 'Kundan Choker Set',            description: 'Bridal-inspired Kundan choker necklace with matching earrings.',                               category: 'Necklaces', price: 149900, mrp: 299900, material: 'Brass, Kundan',           weight_grams: 60, occasion: 'Wedding, Bridal',  stock: 6,  is_featured: 1 },
]

const COUPONS = [
  { code: 'DIWALI20', discount_type: 'percent', discount_value: 20, min_order_value: 49900,  max_discount: 20000, usage_limit: null, is_active: 1, expires_at: '2025-11-01' },
  { code: 'SAVE50',   discount_type: 'flat',    discount_value: 50, min_order_value: 0,       max_discount: null,  usage_limit: null, is_active: 1, expires_at: '2025-12-31' },
  { code: 'FIRST10',  discount_type: 'percent', discount_value: 10, min_order_value: 29900,   max_discount: 9900,  usage_limit: 1000, is_active: 1, expires_at: '2026-01-01' },
]

export async function GET() {
  try {
    // Ensure tables exist
    initializeDatabase()

    // Wipe existing
    db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM reviews; DELETE FROM products; DELETE FROM categories; DELETE FROM coupons;')

    // Seed categories
    const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name, slug) VALUES (?, ?)')
    for (const c of CATEGORIES) insertCat.run(c.name, c.slug)

    // Build category lookup
    const cats = db.prepare('SELECT id, slug FROM categories').all() as { id: number; slug: string }[]
    const catMap = Object.fromEntries(cats.map(c => [c.slug.toLowerCase(), c.id]))
    const allCats = db.prepare('SELECT id, name FROM categories').all() as { id: number; name: string }[]
    const nameToId = Object.fromEntries(allCats.map(c => [c.name, c.id]))

    // Seed products
    const insertProd = db.prepare(`
      INSERT INTO products (name, description, price, mrp, category_id, material, weight_grams, occasion, stock, is_featured, is_active)
      VALUES (@name, @description, @price, @mrp, @category_id, @material, @weight_grams, @occasion, @stock, @is_featured, @is_active)
    `)
    for (const p of PRODUCTS) {
      insertProd.run({ ...p, category_id: nameToId[p.category] ?? 1, is_active: 1 })
    }

    // Seed coupons
    const insertCoupon = db.prepare(`
      INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order_value, max_discount, usage_limit, is_active, expires_at)
      VALUES (@code, @discount_type, @discount_value, @min_order_value, @max_discount, @usage_limit, @is_active, @expires_at)
    `)
    for (const c of COUPONS) insertCoupon.run(c)

    const productCount = (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number }).count
    const couponCount  = (db.prepare('SELECT COUNT(*) AS count FROM coupons').get()  as { count: number }).count

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully!',
      seeded: { categories: CATEGORIES.length, products: productCount, coupons: couponCount },
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
