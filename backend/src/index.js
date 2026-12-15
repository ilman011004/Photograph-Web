import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase, getDbStatus } from './config/db.js';
import { getMailerStatus } from './services/mailer.js';
import { initSettings } from './services/settings.js';
import authRouter from './routes/auth.js';
import catalogRouter from './routes/catalog.js';
import bookingsRouter from './routes/bookings.js';
import adminRouter from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(',').map((s) => s.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));

// Sajikan folder file foto hasil upload admin di /uploads/...
const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));

// Halaman status ringkas jika root backend (http://127.0.0.1:3001/) dibuka di browser
app.get('/', (_req, res) => {
  const db = getDbStatus();
  const mailer = getMailerStatus();
  res.type('html').send(`<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>MALENS CREATIVE — Backend API</title>
<style>body{font-family:system-ui,sans-serif;background:#141414;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
.box{max-width:520px;background:#1d1d1d;border:1px solid #333;border-radius:10px;padding:28px}
h1{font-size:1.25rem;margin:0 0 8px;letter-spacing:.08em}p{color:#bdbdbd;font-size:.92rem;line-height:1.6}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 16px}
.pill{display:inline-block;padding:4px 10px;border-radius:99px;font-size:.78rem;font-weight:600;background:#333;color:#fff}
.pill.ok{background:#fff;color:#141414}
a{display:inline-block;margin-right:10px;margin-top:8px;padding:9px 16px;border-radius:6px;text-decoration:none;font-size:.84rem;font-weight:600;background:#fff;color:#141414}
a.alt{background:transparent;color:#fff;border:1px solid #555}</style></head>
<body><div class="box">
<h1>MALENS CREATIVE — BACKEND API</h1>
<div class="pills">
  <span class="pill ${db.connected ? 'ok' : ''}">Database: ${db.connected ? 'PostgreSQL Terhubung' : db.message}</span>
  <span class="pill ${mailer.configured ? 'ok' : ''}">Email Notif: ${mailer.configured ? 'Aktif' : 'Belum Diatur'}</span>
</div>
<p>Ini adalah server Backend Express.js (port ${PORT}). Untuk membuka tampilan website, buka alamat Frontend React (Vite) Anda:</p>
<a href="http://localhost:5174/">Buka Website (5174)</a>
<a href="http://localhost:5173/" class="alt">Coba Port 5173</a>
<a href="/api/health" class="alt">Cek /api/health</a>
</div></body></html>`);
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MALENS CREATIVE — Photo & Video Commercial API',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    mailer: getMailerStatus(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api', catalogRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/admin', adminRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

async function startServer() {
  await initDatabase();
  await initSettings();
  const server = app.listen(PORT, HOST, () => {
    console.log(`[Express] MALENS CREATIVE API berjalan di http://${HOST}:${PORT}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Express] Port ${PORT} sedang dipakai proses lain. Ubah PORT di backend/.env (misal 3002 atau 8081).`
      );
      process.exit(1);
    }
    throw err;
  });
}

startServer();
