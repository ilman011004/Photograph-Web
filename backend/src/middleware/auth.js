import { verifyToken } from '../utils/auth.js';

export function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({
      error: 'Silakan login terlebih dahulu untuk melanjutkan.',
    });
  }
  req.user = payload;
  return next();
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({
      error: 'Akses ditolak. Silakan login sebagai admin.',
    });
  }
  if (payload.role !== 'admin') {
    return res.status(403).json({
      error: 'Halaman ini khusus untuk akun Admin.',
    });
  }
  req.user = payload;
  return next();
}
