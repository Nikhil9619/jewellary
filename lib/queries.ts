import db from './db'

// ─── Types ─────────────────────────────────────────────────────────────────
export interface Category {
  id: number; name: string; slug: string; image_url: string | null; created_at: string;
}
export interface Product {
  id: number; name: string; description: string | null; price: number; mrp: number;
  category_id: number; category_name?: string; material: string | null; weight_grams: number | null;
  occasion: string | null; stock: number; is_featured: 0 | 1; is_active: 0 | 1; created_at: string;
  images?: ProductImage[];
}
export interface ProductImage {
  id: number; product_id: number; image_url: string; sort_order: number;
}
export interface Order {
  id: number; user_id: number | null; address_id: number | null;
  total_amount: number; discount_amount: number; delivery_charge: number; final_amount: number;
  payment_method: string; payment_status: string; order_status: string;
  razorpay_order_id: string | null; razorpay_payment_id: string | null;
  notes: string | null; created_at: string; updated_at: string;
  items?: OrderItem[]; customer?: string; address?: string;
}
export interface OrderItem {
  id: number; order_id: number; product_id: number | null;
  name: string; price: number; quantity: number; image_url: string | null;
}
export interface Coupon {
  id: number; code: string; discount_type: 'percent' | 'flat'; discount_value: number;
  min_order_value: number; max_discount: number | null; usage_limit: number | null;
  used_count: number; is_active: 0 | 1; expires_at: string | null; created_at: string;
}
export interface Review {
  id: number; product_id: number; user_id: number; rating: number;
  comment: string | null; created_at: string; author?: string;
}

// ─── CATEGORIES ─────────────────────────────────────────────────────────────
export const categoryQueries = {
  getAll: () =>
    db.prepare('SELECT * FROM categories ORDER BY name').all() as Category[],

  getBySlug: (slug: string) =>
    db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug) as Category | undefined,

  getByName: (name: string) =>
    db.prepare('SELECT * FROM categories WHERE LOWER(name) = LOWER(?)').get(name) as Category | undefined,

  create: (name: string, slug: string, image_url?: string) =>
    db.prepare('INSERT INTO categories (name, slug, image_url) VALUES (?, ?, ?)').run(name, slug, image_url ?? null),
}

// ─── PRODUCTS ───────────────────────────────────────────────────────────────
export const productQueries = {
  getAll: (filters: { category_id?: number; is_active?: number; is_featured?: number; search?: string } = {}) => {
    const conditions: string[] = []
    const params: (string | number)[] = []
    if (filters.is_active    !== undefined) { conditions.push('p.is_active = ?');    params.push(filters.is_active) }
    if (filters.is_featured  !== undefined) { conditions.push('p.is_featured = ?');  params.push(filters.is_featured) }
    if (filters.category_id  !== undefined) { conditions.push('p.category_id = ?');  params.push(filters.category_id) }
    if (filters.search) { conditions.push('p.name LIKE ?'); params.push(`%${filters.search}%`) }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
    const products = db.prepare(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${where}
      ORDER BY p.created_at DESC
    `).all(...params) as Product[]

    const imgStmt = db.prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order')
    for (const p of products) {
      p.images = imgStmt.all(p.id) as ProductImage[]
    }
    return products
  },

  getById: (id: number) => {
    const product = db.prepare(`
      SELECT p.*, c.name AS category_name
      FROM products p LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(id) as Product | undefined
    if (!product) return undefined
    product.images = db.prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order').all(id) as ProductImage[]
    return product
  },

  getFeatured: (limit = 8) => {
    const products = db.prepare(`
      SELECT p.*, c.name AS category_name FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_featured = 1 AND p.is_active = 1
      ORDER BY p.created_at DESC LIMIT ?
    `).all(limit) as Product[]
    
    const imgStmt = db.prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order')
    for (const p of products) {
      p.images = imgStmt.all(p.id) as ProductImage[]
    }
    return products
  },

  create: (data: Omit<Product, 'id' | 'created_at' | 'images' | 'category_name'>) => {
    const r = db.prepare(`
      INSERT INTO products (name, description, price, mrp, category_id, material, weight_grams, occasion, stock, is_featured, is_active)
      VALUES (@name, @description, @price, @mrp, @category_id, @material, @weight_grams, @occasion, @stock, @is_featured, @is_active)
    `).run(data)
    return r.lastInsertRowid as number
  },

  update: (id: number, data: Partial<Omit<Product, 'id' | 'created_at' | 'images' | 'category_name'>>) => {
    if (Object.keys(data).length === 0) return;
    const sets = Object.keys(data).map(k => `${k} = @${k}`).join(', ')
    return db.prepare(`UPDATE products SET ${sets} WHERE id = @id`).run({ ...data, id })
  },

  setImages: (productId: number, imageUrls: string[]) => {
    db.prepare('DELETE FROM product_images WHERE product_id = ?').run(productId)
    const insert = db.prepare('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)')
    imageUrls.forEach((url, index) => insert.run(productId, url, index))
  },

  delete: (id: number) =>
    db.prepare('DELETE FROM products WHERE id = ?').run(id),

  updateStock: (id: number, delta: number) =>
    db.prepare('UPDATE products SET stock = MAX(0, stock + ?) WHERE id = ?').run(delta, id),

  getStats: () => db.prepare(`
    SELECT
      COUNT(*)                              AS total,
      SUM(CASE WHEN stock = 0 THEN 1 END)  AS out_of_stock,
      SUM(CASE WHEN stock < 5 THEN 1 END)  AS low_stock,
      SUM(CASE WHEN is_featured = 1 THEN 1 END) AS featured
    FROM products WHERE is_active = 1
  `).get() as { total: number; out_of_stock: number; low_stock: number; featured: number },
}

// ─── ORDERS ─────────────────────────────────────────────────────────────────
export const orderQueries = {
  getAll: (status?: string) => {
    const where = status ? 'WHERE o.order_status = ?' : ''
    const params = status ? [status] : []
    return db.prepare(`
      SELECT o.*, u.full_name AS customer, a.line1 || ', ' || a.city AS address
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN addresses a ON o.address_id = a.id
      ${where}
      ORDER BY o.created_at DESC
    `).all(...params) as Order[]
  },

  getById: (id: number) => {
    const order = db.prepare(`
      SELECT o.*, u.full_name AS customer, u.email, u.phone AS customer_phone,
             a.full_name AS addr_name, a.phone AS addr_phone, a.line1, a.line2, a.city, a.state, a.pincode
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN addresses a ON o.address_id = a.id
      WHERE o.id = ?
    `).get(id) as Order | undefined
    if (!order) return undefined
    order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id) as OrderItem[]
    return order
  },

  create: (data: {
    user_id?: number; address_id?: number;
    total_amount: number; discount_amount: number; delivery_charge: number; final_amount: number;
    payment_method: string; razorpay_order_id?: string; notes?: string;
  }) => {
    const r = db.prepare(`
      INSERT INTO orders (user_id, address_id, total_amount, discount_amount, delivery_charge, final_amount, payment_method, razorpay_order_id, notes)
      VALUES (@user_id, @address_id, @total_amount, @discount_amount, @delivery_charge, @final_amount, @payment_method, @razorpay_order_id, @notes)
    `).run({ user_id: null, address_id: null, razorpay_order_id: null, notes: null, ...data })
    return r.lastInsertRowid as number
  },

  addItems: (order_id: number, items: { product_id?: number; name: string; price: number; quantity: number; image_url?: string }[]) => {
    const stmt = db.prepare('INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url) VALUES (?, ?, ?, ?, ?, ?)')
    for (const item of items) {
      stmt.run(order_id, item.product_id ?? null, item.name, item.price, item.quantity, item.image_url ?? null)
    }
  },

  updateStatus: (id: number, order_status: string) =>
    db.prepare("UPDATE orders SET order_status = ?, updated_at = datetime('now') WHERE id = ?").run(order_status, id),

  updatePayment: (id: number, payment_status: string, razorpay_payment_id: string) =>
    db.prepare("UPDATE orders SET payment_status = ?, razorpay_payment_id = ?, updated_at = datetime('now') WHERE id = ?")
      .run(payment_status, razorpay_payment_id, id),

  getStats: () => db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE date(created_at) = date('now'))              AS today,
      SUM(final_amount) FILTER (WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now') AND payment_status = 'paid') AS month_revenue,
      COUNT(*) FILTER (WHERE order_status = 'pending')                    AS pending,
      COUNT(*) FILTER (WHERE order_status = 'shipped')                    AS shipped
    FROM orders
  `).get() as { today: number; month_revenue: number; pending: number; shipped: number },
}

// ─── COUPONS ─────────────────────────────────────────────────────────────────
export const couponQueries = {
  getAll: () =>
    db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all() as Coupon[],

  getByCode: (code: string) =>
    db.prepare('SELECT * FROM coupons WHERE code = ?').get(code.toUpperCase()) as Coupon | undefined,

  validate: (code: string, order_amount_paise: number): { valid: boolean; discount: number; message: string } => {
    const c = couponQueries.getByCode(code)
    if (!c) return { valid: false, discount: 0, message: 'Invalid coupon code.' }
    if (!c.is_active) return { valid: false, discount: 0, message: 'This coupon is no longer active.' }
    if (c.expires_at && new Date(c.expires_at) < new Date()) return { valid: false, discount: 0, message: 'Coupon has expired.' }
    if (c.usage_limit && c.used_count >= c.usage_limit) return { valid: false, discount: 0, message: 'Coupon usage limit reached.' }
    if (order_amount_paise < c.min_order_value) return { valid: false, discount: 0, message: `Minimum order ₹${c.min_order_value / 100} required.` }
    let discount = c.discount_type === 'percent'
      ? Math.round((order_amount_paise * c.discount_value) / 100)
      : c.discount_value * 100
    if (c.max_discount) discount = Math.min(discount, c.max_discount)
    return { valid: true, discount, message: `${c.code} applied — ₹${discount / 100} off!` }
  },

  incrementUsage: (code: string) =>
    db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(code.toUpperCase()),

  create: (data: Omit<Coupon, 'id' | 'used_count' | 'created_at'>) =>
    db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_discount, usage_limit, is_active, expires_at)
      VALUES (@code, @discount_type, @discount_value, @min_order_value, @max_discount, @usage_limit, @is_active, @expires_at)
    `).run({ max_discount: null, usage_limit: null, expires_at: null, ...data }),

  toggleActive: (id: number) =>
    db.prepare('UPDATE coupons SET is_active = 1 - is_active WHERE id = ?').run(id),

  delete: (id: number) =>
    db.prepare('DELETE FROM coupons WHERE id = ?').run(id),
}

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
export const reviewQueries = {
  getByProduct: (product_id: number) =>
    db.prepare(`
      SELECT r.*, u.full_name AS author FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ? ORDER BY r.created_at DESC
    `).all(product_id) as Review[],

  getRatingStats: (product_id: number) =>
    db.prepare(`
      SELECT AVG(rating) AS avg_rating, COUNT(*) AS count,
        SUM(CASE WHEN rating=5 THEN 1 ELSE 0 END) AS r5,
        SUM(CASE WHEN rating=4 THEN 1 ELSE 0 END) AS r4,
        SUM(CASE WHEN rating=3 THEN 1 ELSE 0 END) AS r3,
        SUM(CASE WHEN rating=2 THEN 1 ELSE 0 END) AS r2,
        SUM(CASE WHEN rating=1 THEN 1 ELSE 0 END) AS r1
      FROM reviews WHERE product_id = ?
    `).get(product_id) as { avg_rating: number; count: number; r5:number; r4:number; r3:number; r2:number; r1:number },
}

// ─── SETTINGS ───────────────────────────────────────────────────────────────
export const settingQueries = {
  get: (key: string) =>
    db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined,
  
  set: (key: string, value: string) =>
    db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))").run(key, value),
}
