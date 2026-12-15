import { Router } from 'express';
import {
  isPostgresConnected,
  query,
  readFallbackStore,
  writeFallbackStore,
} from '../config/db.js';
import { hashPassword, verifyPassword, signToken, sanitizeUser } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Register akun customer baru
router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim().slice(0, 120);
    const email = String(req.body.email || '').trim().toLowerCase().slice(0, 160);
    const whatsapp = String(req.body.whatsapp || '').trim().slice(0, 40);
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password minimal 6 karakter.' });
    }

    const passwordHash = hashPassword(password);

    if (isPostgresConnected()) {
      const exists = await query('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
      if (exists.rows.length > 0) {
        return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
      }

      const { rows } = await query(
        `INSERT INTO users (name, email, whatsapp, password_hash, role)
         VALUES ($1, $2, $3, $4, 'customer')
         RETURNING id, name, email, whatsapp, role, created_at`,
        [name, email, whatsapp || null, passwordHash]
      );

      const user = sanitizeUser(rows[0]);
      const token = signToken(user);
      return res.status(201).json({ token, user });
    }

    const store = readFallbackStore();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
    }

    const nextId = store.users.length ? Math.max(...store.users.map((u) => u.id)) + 1 : 1;
    const newUser = {
      id: nextId,
      name,
      email,
      whatsapp: whatsapp || '',
      password_hash: passwordHash,
      role: 'customer',
      created_at: new Date().toISOString(),
    };
    store.users.push(newUser);
    writeFallbackStore(store);

    const user = sanitizeUser(newUser);
    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('[POST /api/auth/register]', err);
    return res.status(500).json({ error: 'Gagal mendaftarkan akun.' });
  }
});

// Login Customer atau Admin (jika requiredRole = 'admin', hanya role admin yang diizinkan)
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const requiredRole = req.body.requiredRole || null;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }

    let found = null;
    if (isPostgresConnected()) {
      const { rows } = await query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [email]);
      found = rows[0] || null;
    } else {
      const store = readFallbackStore();
      found = store.users.find((u) => u.email.toLowerCase() === email) || null;
    }

    if (!found || !verifyPassword(password, found.password_hash)) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    if (requiredRole === 'admin' && found.role !== 'admin') {
      return res.status(403).json({
        error: 'Akun ini bukan akun Admin. Gunakan akun Administrator untuk masuk ke /admin.',
      });
    }

    const user = sanitizeUser(found);
    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('[POST /api/auth/login]', err);
    return res.status(500).json({ error: 'Gagal memproses login.' });
  }
});

// Ambil profil user aktif dari token
router.get('/me', requireAuth, async (req, res) => {
  try {
    if (isPostgresConnected()) {
      const { rows } = await query(
        'SELECT id, name, email, whatsapp, role, created_at FROM users WHERE id = $1 LIMIT 1',
        [req.user.id]
      );
      if (!rows.length) return res.status(401).json({ error: 'Sesi tidak valid.' });
      return res.json({ user: sanitizeUser(rows[0]) });
    }

    const store = readFallbackStore();
    const found = store.users.find((u) => u.id === req.user.id);
    if (!found) return res.status(401).json({ error: 'Sesi tidak valid.' });
    return res.json({ user: sanitizeUser(found) });
  } catch (err) {
    console.error('[GET /api/auth/me]', err);
    return res.status(500).json({ error: 'Gagal memeriksa sesi.' });
  }
});

export default router;
