import db from './db'

export function initializeDatabase() {
  db.exec(`

    -- =====================
    -- USERS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name   TEXT    NOT NULL,
      email       TEXT    NOT NULL UNIQUE,
      phone       TEXT,
      password    TEXT    NOT NULL,
      role        TEXT    NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')),
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- CATEGORIES TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS categories (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL UNIQUE,
      slug        TEXT    NOT NULL UNIQUE,
      image_url   TEXT,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- PRODUCTS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS products (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL,
      description   TEXT,
      price         INTEGER NOT NULL,                  -- stored in paise (₹1 = 100 paise)
      mrp           INTEGER NOT NULL,                  -- stored in paise
      category_id   INTEGER NOT NULL REFERENCES categories(id),
      material      TEXT,
      weight_grams  REAL,
      occasion      TEXT,
      stock         INTEGER NOT NULL DEFAULT 0,
      is_featured   INTEGER NOT NULL DEFAULT 0 CHECK(is_featured IN (0,1)),
      is_active     INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- PRODUCT IMAGES TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS product_images (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      image_url   TEXT    NOT NULL,
      sort_order  INTEGER NOT NULL DEFAULT 0
    );

    -- =====================
    -- ADDRESSES TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS addresses (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      full_name   TEXT    NOT NULL,
      phone       TEXT    NOT NULL,
      line1       TEXT    NOT NULL,
      line2       TEXT,
      landmark    TEXT,
      city        TEXT    NOT NULL,
      state       TEXT    NOT NULL,
      pincode     TEXT    NOT NULL,
      is_default  INTEGER NOT NULL DEFAULT 0 CHECK(is_default IN (0,1)),
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- ORDERS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS orders (
      id                  INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id             INTEGER REFERENCES users(id),
      address_id          INTEGER REFERENCES addresses(id),
      total_amount        INTEGER NOT NULL,             -- paise
      discount_amount     INTEGER NOT NULL DEFAULT 0,   -- paise
      delivery_charge     INTEGER NOT NULL DEFAULT 0,   -- paise
      final_amount        INTEGER NOT NULL,             -- paise
      payment_method      TEXT    NOT NULL CHECK(payment_method IN ('upi','cod','card','emi','netbanking')),
      payment_status      TEXT    NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending','paid','failed','refunded')),
      order_status        TEXT    NOT NULL DEFAULT 'placed'  CHECK(order_status  IN ('placed','confirmed','shipped','delivered','cancelled')),
      razorpay_order_id   TEXT,
      razorpay_payment_id TEXT,
      notes               TEXT,
      created_at          TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at          TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- ORDER ITEMS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS order_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id  INTEGER REFERENCES products(id),
      name        TEXT    NOT NULL,   -- snapshot at purchase time
      price       INTEGER NOT NULL,   -- paise, snapshot at purchase time
      quantity    INTEGER NOT NULL DEFAULT 1,
      image_url   TEXT
    );

    -- =====================
    -- COUPONS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS coupons (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      code              TEXT    NOT NULL UNIQUE,
      discount_type     TEXT    NOT NULL DEFAULT 'percent' CHECK(discount_type IN ('percent','flat')),
      discount_value    INTEGER NOT NULL,
      min_order_value   INTEGER NOT NULL DEFAULT 0,   -- paise
      max_discount      INTEGER,                       -- paise cap for percent coupons
      usage_limit       INTEGER,
      used_count        INTEGER NOT NULL DEFAULT 0,
      is_active         INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
      expires_at        TEXT,
      created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- =====================
    -- REVIEWS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS reviews (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
      rating      INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment     TEXT,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE(product_id, user_id)   -- one review per user per product
    );

    -- =====================
    -- WISHLIST TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS wishlist (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
      product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    -- =====================
    -- CART TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS cart (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
      product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity    INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    -- =====================
    -- PERFORMANCE INDEXES
    -- =====================
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_price    ON products(price);
    CREATE INDEX IF NOT EXISTS idx_products_active   ON products(is_active);
    CREATE INDEX IF NOT EXISTS idx_orders_user       ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders(order_status);
    CREATE INDEX IF NOT EXISTS idx_reviews_product   ON reviews(product_id);
    CREATE INDEX IF NOT EXISTS idx_cart_user         ON cart(user_id);
    CREATE INDEX IF NOT EXISTS idx_wishlist_user     ON wishlist(user_id);

    -- =====================
    -- SETTINGS TABLE
    -- =====================
    CREATE TABLE IF NOT EXISTS settings (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL,
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Initialize default hero campaign image
    INSERT OR IGNORE INTO settings (key, value) VALUES (
      'hero_campaign_image', 
      'https://images.unsplash.com/photo-1599643478514-4a4204561845?q=80&w=2000&auto=format&fit=crop'
    );

  `)

  console.log('✅ Jewelova database initialized successfully.')
}
