const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('noirframe_token') || '';
}

export function setStoredToken(token) {
  if (token) localStorage.setItem('noirframe_token', token);
  else localStorage.removeItem('noirframe_token');
}

async function request(path, options = {}) {
  const token = options.token ?? getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Permintaan gagal (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  getHealth: () => request('/health'),
  getStudio: () => request('/studio'),
  getCatalog: () => request('/catalog'),
  getCategoryPortfolio: (slug) => request(`/portfolio/category/${encodeURIComponent(slug)}`),

  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Customer Bookings (Wajib Login)
  getMyBookings: () => request('/bookings/mine'),
  trackBooking: (code) => request(`/bookings/track/${encodeURIComponent(code)}`),
  createBooking: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin (/admin — Wajib Role Admin)
  adminOverview: () => request('/admin/overview'),
  adminGetSettings: () => request('/admin/settings'),
  adminUpdateSettings: (payload) =>
    request('/admin/settings', { method: 'PATCH', body: JSON.stringify(payload) }),
  adminTestEmail: () => request('/admin/test-email', { method: 'POST' }),
  adminUploadImage: (file) =>
    new Promise((resolve, reject) => {
      if (!file) return reject(new Error('Pilih file gambar terlebih dahulu.'));
      if (file.size > 10 * 1024 * 1024) {
        return reject(new Error('Ukuran gambar maksimal 10 MB.'));
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await request('/admin/upload', {
            method: 'POST',
            body: JSON.stringify({
              filename: file.name,
              dataUrl: reader.result,
            }),
          });
          resolve(res);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.readAsDataURL(file);
    }),
  adminCreateService: (payload) =>
    request('/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateService: (id, payload) =>
    request(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminDeleteService: (id) =>
    request(`/admin/services/${id}`, { method: 'DELETE' }),
  adminUpdateBookingStatus: (id, status) =>
    request(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminDeleteBooking: (id) =>
    request(`/admin/bookings/${id}`, { method: 'DELETE' }),
  adminCreatePortfolio: (payload) =>
    request('/admin/portfolio', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdatePortfolio: (id, payload) =>
    request(`/admin/portfolio/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminDeletePortfolio: (id) =>
    request(`/admin/portfolio/${id}`, { method: 'DELETE' }),
  adminCreatePackage: (payload) =>
    request('/admin/packages', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdatePackage: (id, payload) =>
    request(`/admin/packages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminDeletePackage: (id) =>
    request(`/admin/packages/${id}`, { method: 'DELETE' }),
};

export function formatRupiah(amount) {
  if (!amount || Number(amount) === 0) return 'Custom / Diskusi';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function buildWhatsAppUrl(phone, message) {
  let cleaned = String(phone || '6281234567890').replace(/[^\d]/g, '');
  if (cleaned.startsWith('0')) cleaned = `62${cleaned.slice(1)}`;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function formatBookingWhatsAppMessage(booking) {
  const addonText =
    Array.isArray(booking.addons) && booking.addons.length > 0
      ? booking.addons.map((a) => `- ${a.name} (${formatRupiah(a.price)})`).join('\n')
      : '- Tidak ada add-on';

  return [
    'Halo MALENS CREATIVE, saya ingin konfirmasi pesanan Photo & Video Commercial:',
    '',
    booking.booking_code ? `Kode Booking: ${booking.booking_code}` : null,
    `Nama: ${booking.customer_name || '-'}`,
    `WhatsApp: ${booking.whatsapp || '-'}`,
    `Kategori: ${booking.category_label || booking.category_slug || '-'}`,
    `Jenis Produksi: ${booking.production_type || '-'}`,
    `Paket: ${booking.package_name || 'Custom Brief'}`,
    `Add-on:\n${addonText}`,
    `Estimasi Total: ${formatRupiah(booking.estimated_total)}`,
    `Tanggal: ${String(booking.event_date || '-').slice(0, 10)}`,
    `Lokasi: ${booking.location || '-'}`,
    booking.notes ? `Catatan: ${booking.notes}` : null,
    '',
    'Mohon konfirmasi ketersediaan jadwal. Terima kasih.',
  ]
    .filter(Boolean)
    .join('\n');
}
