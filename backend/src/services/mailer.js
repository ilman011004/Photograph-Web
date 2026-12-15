import nodemailer from 'nodemailer';
import { getInternalSettings } from './settings.js';

let lastEmailState = {
  lastSentAt: null,
  lastRecipient: null,
  lastError: null,
};

function formatRupiah(amount) {
  if (!amount || Number(amount) === 0) return 'Custom / Diskusi';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isMailerConfigured() {
  const s = getInternalSettings();
  const user = (s.smtp_user || '').trim();
  const pass = (s.smtp_pass || '').trim();
  const to = (s.owner_notify_email || s.studio_email || '').trim();
  return Boolean(
    user &&
      pass &&
      to &&
      !user.includes('emailanda@') &&
      !pass.includes('xxxx-') &&
      !to.includes('emailpemilik@')
  );
}

export function getMailerStatus() {
  const s = getInternalSettings();
  return {
    configured: isMailerConfigured(),
    host: s.smtp_host || 'smtp.gmail.com',
    recipient: (s.owner_notify_email || s.studio_email || '').trim(),
    ...lastEmailState,
  };
}

function createTransporter() {
  const s = getInternalSettings();
  const host = s.smtp_host || 'smtp.gmail.com';
  const port = Number(s.smtp_port || 465);
  const secure = typeof s.smtp_secure === 'boolean' ? s.smtp_secure : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: s.smtp_user,
      pass: s.smtp_pass,
    },
  });
}

function buildOwnerEmailHtml(booking) {
  const s = getInternalSettings();
  const studioName = s.studio_name || 'MALENS CREATIVE';
  const adminUrl = `${(process.env.CLIENT_ORIGIN || 'http://localhost:5174').split(',')[0].trim()}/admin`;
  const cleanWa = String(booking.whatsapp || '').replace(/[^\d]/g, '');
  const waIntl = cleanWa.startsWith('0') ? `62${cleanWa.slice(1)}` : cleanWa;
  const waReplyUrl = `https://wa.me/${waIntl}?text=${encodeURIComponent(
    `Halo ${booking.customer_name}, kami dari ${studioName} mengonfirmasi pesanan ${booking.booking_code} (${booking.package_name}).`
  )}`;

  const addonsHtml =
    Array.isArray(booking.addons) && booking.addons.length > 0
      ? booking.addons
          .map((a) => `${escapeHtml(a.name)} (${escapeHtml(formatRupiah(a.price))})`)
          .join(', ')
      : 'Tidak ada add-on';

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f4f4f4;padding:24px;color:#141414;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dddddd;border-radius:8px;overflow:hidden;">
      <div style="background:#141414;color:#ffffff;padding:22px 26px;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#aaaaaa;">${escapeHtml(studioName)} · NOTIFIKASI PESANAN BARU</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:700;">Pesanan Baru Masuk: ${escapeHtml(booking.booking_code)}</h2>
      </div>

      <div style="padding:24px 26px;">
        <p style="margin:0 0 18px;font-size:14px;color:#444444;line-height:1.6;">
          Halo Admin, ada pesanan jasa baru melalui website (via <strong>${escapeHtml(
            (booking.order_channel || 'web').toUpperCase()
          )}</strong>). Berikut detail lengkapnya:
        </p>

        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;width:38%;">Kode Booking</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;font-weight:700;">${escapeHtml(booking.booking_code)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Nama Pelanggan</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;font-weight:600;">${escapeHtml(booking.customer_name)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">WhatsApp</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(booking.whatsapp)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Email</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(booking.email || '-')}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Kategori</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;font-weight:600;">${escapeHtml(booking.category_label)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Jenis Produksi</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(booking.production_type)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Paket</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;font-weight:600;">${escapeHtml(booking.package_name)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Add-On</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${addonsHtml}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Tanggal Acara</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;font-weight:600;">${escapeHtml(String(booking.event_date).slice(0, 10))}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Lokasi</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(booking.location)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;color:#666666;">Catatan / Brief</td><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(booking.notes || '-')}</td></tr>
          <tr><td style="padding:12px 0;color:#141414;font-weight:700;">Estimasi Total</td><td style="padding:12px 0;font-size:16px;font-weight:700;color:#141414;">${escapeHtml(formatRupiah(booking.estimated_total))}</td></tr>
        </table>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="${waReplyUrl}" style="display:inline-block;padding:11px 18px;background:#141414;color:#ffffff;text-decoration:none;border-radius:6px;font-size:13px;font-weight:700;">Balas Klien via WhatsApp</a>
          <a href="${adminUrl}" style="display:inline-block;padding:11px 18px;background:#ffffff;color:#141414;border:1px solid #141414;text-decoration:none;border-radius:6px;font-size:13px;font-weight:700;margin-left:8px;">Buka Dashboard Admin</a>
        </div>
      </div>
    </div>
  </div>`;
}

function buildCustomerReceiptHtml(booking) {
  const s = getInternalSettings();
  const studioName = s.studio_name || 'MALENS CREATIVE';
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f4f4f4;padding:24px;color:#141414;">
    <div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #dddddd;border-radius:8px;overflow:hidden;">
      <div style="background:#141414;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#aaaaaa;">${escapeHtml(studioName)}</div>
        <h2 style="margin:6px 0 0;font-size:19px;">Reservasi Anda Berhasil Tercatat</h2>
      </div>
      <div style="padding:22px 24px;font-size:14px;line-height:1.65;color:#333333;">
        <p>Halo <strong>${escapeHtml(booking.customer_name)}</strong>,</p>
        <p>Terima kasih telah memesan layanan Photo &amp; Video Commercial kami. Berikut ringkasan reservasi Anda:</p>
        <div style="background:#f7f7f7;border:1px solid #e5e5e5;border-radius:6px;padding:14px 16px;margin:16px 0;">
          <div><strong>Kode Booking:</strong> ${escapeHtml(booking.booking_code)}</div>
          <div><strong>Kategori &amp; Paket:</strong> ${escapeHtml(booking.category_label)} — ${escapeHtml(booking.package_name)}</div>
          <div><strong>Tanggal &amp; Lokasi:</strong> ${escapeHtml(String(booking.event_date).slice(0, 10))} · ${escapeHtml(booking.location)}</div>
          <div><strong>Estimasi Total:</strong> ${escapeHtml(formatRupiah(booking.estimated_total))}</div>
        </div>
        <p>Tim kami akan segera meninjau jadwal dan menghubungi Anda melalui WhatsApp <strong>${escapeHtml(booking.whatsapp)}</strong>.</p>
      </div>
    </div>
  </div>`;
}

/**
 * Mengirim email notifikasi ke pemilik jasa (dan bukti reservasi ke pelanggan jika email diisi).
 * Tidak melempar error ke endpoint booking agar pemesanan tetap sukses meski SMTP sedang gangguan.
 */
export async function sendNewBookingEmails(booking) {
  if (!isMailerConfigured()) {
    console.log(
      `[Email] Pesanan ${booking.booking_code} tercatat. Atur Email Pengirim, App Password, & Email Penerima di menu /admin -> Pengaturan agar notifikasi email otomatis terkirim.`
    );
    return { sent: false, reason: 'not-configured' };
  }

  const s = getInternalSettings();
  const studioName = s.studio_name || 'MALENS CREATIVE';
  const fromAddress = `"${studioName}" <${s.smtp_user}>`;
  const ownerEmail = (s.owner_notify_email || s.studio_email).trim();

  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: fromAddress,
      to: ownerEmail,
      subject: `[Pesanan Baru] ${booking.booking_code} — ${booking.category_label} (${booking.customer_name})`,
      html: buildOwnerEmailHtml(booking),
    });

    lastEmailState = {
      lastSentAt: new Date().toISOString(),
      lastRecipient: ownerEmail,
      lastError: null,
    };
    console.log(`[Email] Notifikasi pesanan ${booking.booking_code} terkirim ke ${ownerEmail}.`);

    // Kirim juga email bukti reservasi ke pelanggan jika pelanggan mengisi email
    if (booking.email && booking.email.includes('@')) {
      await transporter
        .sendMail({
          from: fromAddress,
          to: booking.email,
          subject: `Bukti Reservasi ${booking.booking_code} — ${studioName}`,
          html: buildCustomerReceiptHtml(booking),
        })
        .catch((err) => {
          console.warn('[Email] Gagal kirim salinan ke email pelanggan:', err.message);
        });
    }

    return { sent: true, recipient: ownerEmail };
  } catch (err) {
    lastEmailState = {
      ...lastEmailState,
      lastError: err.message,
    };
    console.error('[Email] Gagal mengirim notifikasi email:', err.message);
    return { sent: false, error: err.message };
  }
}

export async function sendTestNotificationEmail() {
  if (!isMailerConfigured()) {
    throw new Error(
      'Notifikasi email belum dikonfigurasi. Buka menu Pengaturan di sidebar Admin, lalu isi Email Pengirim (Gmail), App Password, dan Email Penerima Notifikasi.'
    );
  }

  const s = getInternalSettings();
  const studioName = s.studio_name || 'MALENS CREATIVE';
  const ownerEmail = (s.owner_notify_email || s.studio_email).trim();
  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"${studioName}" <${s.smtp_user}>`,
    to: ownerEmail,
    subject: `[Tes Notifikasi] Email Pesanan ${studioName} Aktif`,
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px;background:#f4f4f4;">
        <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #dddddd;border-radius:8px;overflow:hidden;">
          <div style="background:#141414;color:#ffffff;padding:18px 22px;">
            <strong>${escapeHtml(studioName)} — Tes Notifikasi Email</strong>
          </div>
          <div style="padding:20px 22px;font-size:14px;color:#333333;line-height:1.6;">
            Selamat! Konfigurasi email notifikasi Anda sudah <strong>aktif dan berhasil terhubung</strong>.
            Mulai sekarang, setiap kali pelanggan melakukan reservasi di website, ringkasan pesanan akan otomatis masuk ke email ini.
          </div>
        </div>
      </div>`,
  });

  lastEmailState = {
    lastSentAt: new Date().toISOString(),
    lastRecipient: ownerEmail,
    lastError: null,
  };
  return { sent: true, recipient: ownerEmail };
}
