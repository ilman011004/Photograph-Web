import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';
import {
  servicesSeed,
  packagesSeed,
  portfolioSeed,
  addonsSeed,
  testimonialsSeed,
  faqsSeed,
} from '../data/defaultSeed.js';
import { hashPassword } from '../utils/auth.js';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const fallbackStorePath = path.resolve(__dirname, '../data/fallback-store.json');

let pool = null;
let dbConnected = false;
let dbStatusMessage = 'Initializing...';

function createPool() {
  const connectionString =
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/MalensCreative';

  return new Pool({
    connectionString,
    connectionTimeoutMillis: 2500,
    idleTimeoutMillis: 30000,
    max: 10,
  });
}

function getDefaultUsers() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@malenscreative.id').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  return [
    {
      id: 1,
      name: 'Administrator Studio',
      email: adminEmail,
      whatsapp: process.env.STUDIO_WHATSAPP || '6281234567890',
      password_hash: hashPassword(adminPassword),
      role: 'admin',
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: 'Demo Client',
      email: 'client@malenscreative.id',
      whatsapp: '081234567890',
      password_hash: hashPassword('client123'),
      role: 'customer',
      created_at: new Date().toISOString(),
    },
  ];
}

function ensureFallbackStore() {
  if (!fs.existsSync(fallbackStorePath)) {
    const initial = {
      users: getDefaultUsers(),
      services: servicesSeed.map((s, idx) => ({ id: idx + 1, ...s })),
      bookings: [],
      portfolio: portfolioSeed.map((p, idx) => ({
        id: idx + 1,
        ...p,
        created_at: new Date().toISOString(),
      })),
      packages: packagesSeed.map((p, idx) => ({ id: idx + 1, ...p })),
    };
    fs.writeFileSync(fallbackStorePath, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

export function readFallbackStore() {
  ensureFallbackStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(fallbackStorePath, 'utf-8'));
    if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
      parsed.users = getDefaultUsers();
    }
    if (!Array.isArray(parsed.services) || parsed.services.length === 0) {
      parsed.services = servicesSeed.map((s, idx) => ({ id: idx + 1, ...s }));
    }
    if (!Array.isArray(parsed.bookings)) parsed.bookings = [];
    if (!Array.isArray(parsed.portfolio)) {
      parsed.portfolio = portfolioSeed.map((p, idx) => ({ id: idx + 1, ...p }));
    }
    if (!Array.isArray(parsed.packages)) {
      parsed.packages = packagesSeed.map((p, idx) => ({ id: idx + 1, ...p }));
    }
    return parsed;
  } catch {
    ensureFallbackStore();
    return JSON.parse(fs.readFileSync(fallbackStorePath, 'utf-8'));
  }
}

export function writeFallbackStore(store) {
  fs.writeFileSync(fallbackStorePath, JSON.stringify(store, null, 2), 'utf-8');
}

async function seedDatabaseIfEmpty(client) {
  // Seed default Admin & Demo Client
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@malenscreative.id').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminCheck = await client.query('SELECT id FROM users WHERE LOWER(email) = $1', [adminEmail]);
  if (adminCheck.rows.length === 0) {
    await client.query(
      `INSERT INTO users (name, email, whatsapp, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin') ON CONFLICT (email) DO NOTHING`,
      ['Administrator Studio', adminEmail, process.env.STUDIO_WHATSAPP || '6281234567890', hashPassword(adminPassword)]
    );
  }

  const demoCheck = await client.query('SELECT id FROM users WHERE LOWER(email) = $1', ['client@malenscreative.id']);
  if (demoCheck.rows.length === 0) {
    await client.query(
      `INSERT INTO users (name, email, whatsapp, password_hash, role)
       VALUES ($1, $2, $3, $4, 'customer') ON CONFLICT (email) DO NOTHING`,
      ['Demo Client', 'client@malenscreative.id', '081234567890', hashPassword('client123')]
    );
  }

  const { rows } = await client.query('SELECT COUNT(*)::int AS count FROM services');
  if (rows[0].count > 0) return;

  for (const s of servicesSeed) {
    await client.query(
      `INSERT INTO services (slug, name, subtitle, description, image_url, banner_url, starting_price, media_types, highlights, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (slug) DO NOTHING`,
      [
        s.slug,
        s.name,
        s.subtitle,
        s.description,
        s.image_url,
        s.banner_url,
        s.starting_price,
        s.media_types,
        s.highlights,
        s.sort_order,
      ]
    );
  }

  for (const p of packagesSeed) {
    await client.query(
      `INSERT INTO packages (code, category_slug, tier_type, tier_label, name, tagline, price, price_note, is_popular, features, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (code) DO NOTHING`,
      [
        p.code,
        p.category_slug,
        p.tier_type,
        p.tier_label,
        p.name,
        p.tagline,
        p.price,
        p.price_note,
        p.is_popular,
        p.features,
        p.sort_order,
      ]
    );
  }

  for (const item of portfolioSeed) {
    await client.query(
      `INSERT INTO portfolio_items (title, category_slug, category_label, media_type, image_url, client_name, location, duration, specs, description, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        item.title,
        item.category_slug,
        item.category_label,
        item.media_type,
        item.image_url,
        item.client_name,
        item.location,
        item.duration,
        item.specs,
        item.description,
        item.sort_order,
      ]
    );
  }

  for (const a of addonsSeed) {
    await client.query(
      `INSERT INTO addons (code, name, description, price, unit_label)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (code) DO NOTHING`,
      [a.code, a.name, a.description, a.price, a.unit_label]
    );
  }

  for (const t of testimonialsSeed) {
    await client.query(
      `INSERT INTO testimonials (client_name, client_role, category_label, rating, quote)
       VALUES ($1,$2,$3,$4,$5)`,
      [t.client_name, t.client_role, t.category_label, t.rating, t.quote]
    );
  }

  for (const f of faqsSeed) {
    await client.query(
      `INSERT INTO faqs (question, answer, sort_order)
       VALUES ($1,$2,$3)`,
      [f.question, f.answer, f.sort_order]
    );
  }

  console.log('[PostgreSQL] Seed data awal berhasil dimasukkan.');
}

async function ensureDatabaseExists(connectionString) {
  let parsedUrl;
  try {
    parsedUrl = new URL(connectionString);
  } catch {
    return;
  }

  const targetDb = parsedUrl.pathname.replace(/^\//, '').trim();
  if (!targetDb || targetDb === 'postgres') return;
  if (!/^[a-zA-Z0-9_]+$/.test(targetDb)) return;

  const adminUrl = new URL(connectionString);
  adminUrl.pathname = '/postgres';

  const adminPool = new Pool({
    connectionString: adminUrl.toString(),
    connectionTimeoutMillis: 3000,
    max: 1,
  });

  try {
    const adminClient = await adminPool.connect();
    try {
      const check = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [
        targetDb,
      ]);
      if (check.rows.length === 0) {
        await adminClient.query(`CREATE DATABASE "${targetDb}"`);
        console.log(`[PostgreSQL] Database "${targetDb}" berhasil dibuat otomatis.`);
      }
    } finally {
      adminClient.release();
    }
  } catch (err) {
    // Jika user tidak punya hak CREATEDB (42501), lanjutkan langsung konek ke database target bila sudah dibuat
    if (err.code === '42501') {
      console.warn('[PostgreSQL] User tidak memiliki hak CREATEDB, mencoba konek langsung ke database target...');
      return;
    }
    throw err;
  } finally {
    await adminPool.end().catch(() => {});
  }
}

export async function initDatabase() {
  const connectionString =
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/MalensCreative';

  try {
    // 1. Cek & buat database otomatis jika belum ada di PostgreSQL
    await ensureDatabaseExists(connectionString);

    // 2. Hubungkan pool ke database target (malens_creative)
    pool = createPool();
    pool.on('error', (err) => {
      console.warn('[PostgreSQL] Pool idle error:', err.message);
    });

    const client = await pool.connect();
    try {
      const schemaSql = fs.readFileSync(path.resolve(__dirname, '../../sql/schema.sql'), 'utf-8');
      await client.query(schemaSql);
      await seedDatabaseIfEmpty(client);
      dbConnected = true;
      dbStatusMessage = 'Terhubung ke PostgreSQL';
      console.log('[PostgreSQL] Koneksi aktif, database & seluruh tabel terverifikasi.');
    } finally {
      client.release();
    }
  } catch (err) {
    dbConnected = false;
    const hint =
      err.code === '28P01'
        ? 'Username/password PostgreSQL salah (kode 28P01) — sesuaikan DATABASE_URL di backend/.env'
        : err.code === '28000'
        ? 'Role/user PostgreSQL tidak ditemukan (kode 28000) — sesuaikan username di backend/.env'
        : `PostgreSQL belum terhubung: ${err.code || err.message}`;
    dbStatusMessage = `Mode Fallback Lokal (${hint})`;
    console.warn(`[PostgreSQL] ${dbStatusMessage}`);
    console.warn(
      '[PostgreSQL] Tip: Sesuaikan DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/MalensCreative di backend/.env lalu jalankan `npm run db:setup`.'
    );
    ensureFallbackStore();
  }
}

export function isPostgresConnected() {
  return dbConnected;
}

export function getDbStatus() {
  return {
    connected: dbConnected,
    engine: dbConnected ? 'postgresql' : 'local-json-fallback',
    message: dbStatusMessage,
  };
}

export function query(text, params) {
  if (!pool) throw new Error('Database pool belum diinisialisasi.');
  return pool.query(text, params);
}

export async function closePool() {
  if (pool) await pool.end();
}
