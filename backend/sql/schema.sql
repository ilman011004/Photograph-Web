-- ============================================================================
-- MALENS CREATIVE — PostgreSQL Database Schema
-- Photo & Video Commercial Platform (Customer Login + Admin /admin + Portfolio)
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  whatsapp VARCHAR(40),
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(40) UNIQUE NOT NULL,
  name VARCHAR(80) NOT NULL,
  subtitle VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  banner_url TEXT NOT NULL,
  starting_price INTEGER NOT NULL,
  media_types TEXT[] NOT NULL DEFAULT ARRAY['Photo', 'Video Commercial'],
  highlights TEXT[] NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS packages (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  category_slug VARCHAR(40) NOT NULL REFERENCES services(slug) ON DELETE CASCADE,
  tier_type VARCHAR(30) NOT NULL CHECK (tier_type IN ('photo', 'combo', 'video')),
  tier_label VARCHAR(60) NOT NULL,
  name VARCHAR(100) NOT NULL,
  tagline VARCHAR(180) NOT NULL,
  price INTEGER NOT NULL,
  price_note VARCHAR(120) NOT NULL,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  features TEXT[] NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id SERIAL PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  category_slug VARCHAR(40) NOT NULL REFERENCES services(slug) ON DELETE CASCADE,
  category_label VARCHAR(60) NOT NULL,
  media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('photo', 'video')),
  image_url TEXT NOT NULL,
  client_name VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  duration VARCHAR(20),
  specs VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS addons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(40) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(180) NOT NULL,
  price INTEGER NOT NULL,
  unit_label VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  booking_code VARCHAR(30) UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(120) NOT NULL,
  whatsapp VARCHAR(40) NOT NULL,
  email VARCHAR(140),
  category_slug VARCHAR(40) NOT NULL,
  category_label VARCHAR(80) NOT NULL,
  production_type VARCHAR(60) NOT NULL,
  package_code VARCHAR(50),
  package_name VARCHAR(120) NOT NULL,
  package_price INTEGER NOT NULL DEFAULT 0,
  addons JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_total INTEGER NOT NULL DEFAULT 0,
  event_date DATE NOT NULL,
  location VARCHAR(180) NOT NULL,
  notes TEXT,
  order_channel VARCHAR(20) NOT NULL DEFAULT 'web' CHECK (order_channel IN ('web', 'whatsapp')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_production', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_packages_category ON packages(category_slug);
CREATE INDEX IF NOT EXISTS idx_portfolio_category ON portfolio_items(category_slug);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_code ON bookings(booking_code);
CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings(created_at DESC);

CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  client_name VARCHAR(100) NOT NULL,
  client_role VARCHAR(120) NOT NULL,
  category_label VARCHAR(60) NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  quote TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS studio_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  studio_name VARCHAR(120) NOT NULL,
  studio_tagline VARCHAR(160) NOT NULL,
  studio_handle VARCHAR(80) NOT NULL,
  studio_whatsapp VARCHAR(40) NOT NULL,
  studio_email VARCHAR(160) NOT NULL,
  studio_city VARCHAR(220) NOT NULL,
  studio_hours VARCHAR(120) NOT NULL,
  owner_notify_email VARCHAR(160) NOT NULL DEFAULT '',
  smtp_host VARCHAR(120) NOT NULL DEFAULT 'smtp.gmail.com',
  smtp_port INTEGER NOT NULL DEFAULT 465,
  smtp_secure BOOLEAN NOT NULL DEFAULT TRUE,
  smtp_user VARCHAR(160) NOT NULL DEFAULT '',
  smtp_pass TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
