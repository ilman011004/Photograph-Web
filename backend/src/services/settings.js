import {
  isPostgresConnected,
  query,
  readFallbackStore,
  writeFallbackStore,
} from '../config/db.js';

let cachedSettings = null;

function isPlaceholder(val) {
  const s = String(val || '').trim().toLowerCase();
  return (
    !s ||
    s.includes('emailanda@') ||
    s.includes('emailpemilik@') ||
    s.includes('xxxx-')
  );
}

export function normalizeWhatsApp(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export function getDefaultSettingsFromEnv() {
  const rawSmtpUser = (process.env.SMTP_USER || '').trim();
  const rawSmtpPass = (process.env.SMTP_PASS || '').trim();
  const rawOwnerEmail = (process.env.OWNER_NOTIFY_EMAIL || '').trim();

  return {
    studio_name: (process.env.STUDIO_NAME || 'MALENS CREATIVE').trim(),
    studio_tagline: (process.env.STUDIO_TAGLINE || 'PHOTO & VIDEO COMMERCIAL').trim(),
    studio_handle: (process.env.STUDIO_HANDLE || '@malens.creative').trim(),
    studio_whatsapp: normalizeWhatsApp(process.env.STUDIO_WHATSAPP || '6281234567890') || '6281234567890',
    studio_email: (process.env.STUDIO_EMAIL || 'booking@malenscreative.id').trim(),
    studio_city: (
      process.env.STUDIO_CITY || 'Malang & Surabaya — Melayani Bromo & Seluruh Indonesia'
    ).trim(),
    studio_hours: (process.env.STUDIO_HOURS || 'Senin – Minggu · 08.00 – 21.00 WIB').trim(),
    owner_notify_email: isPlaceholder(rawOwnerEmail) ? '' : rawOwnerEmail,
    smtp_host: (process.env.SMTP_HOST || 'smtp.gmail.com').trim(),
    smtp_port: Number(process.env.SMTP_PORT || 465) || 465,
    smtp_secure: String(process.env.SMTP_SECURE ?? 'true') !== 'false',
    smtp_user: isPlaceholder(rawSmtpUser) ? '' : rawSmtpUser,
    smtp_pass: isPlaceholder(rawSmtpPass) ? '' : rawSmtpPass,
    updated_at: new Date().toISOString(),
  };
}

function mergeWithDefaults(row) {
  const defs = getDefaultSettingsFromEnv();
  if (!row) return defs;
  return {
    studio_name: row.studio_name || defs.studio_name,
    studio_tagline: row.studio_tagline || defs.studio_tagline,
    studio_handle: row.studio_handle || defs.studio_handle,
    studio_whatsapp: normalizeWhatsApp(row.studio_whatsapp) || defs.studio_whatsapp,
    studio_email: row.studio_email || defs.studio_email,
    studio_city: row.studio_city || defs.studio_city,
    studio_hours: row.studio_hours || defs.studio_hours,
    owner_notify_email: row.owner_notify_email ?? defs.owner_notify_email,
    smtp_host: row.smtp_host || defs.smtp_host,
    smtp_port: Number(row.smtp_port) || defs.smtp_port,
    smtp_secure: typeof row.smtp_secure === 'boolean' ? row.smtp_secure : defs.smtp_secure,
    smtp_user: row.smtp_user ?? defs.smtp_user,
    smtp_pass: row.smtp_pass ?? defs.smtp_pass,
    updated_at: row.updated_at || new Date().toISOString(),
  };
}

export async function initSettings() {
  const defaults = getDefaultSettingsFromEnv();

  if (isPostgresConnected()) {
    try {
      const { rows } = await query('SELECT * FROM studio_settings WHERE id = 1 LIMIT 1');
      if (rows.length > 0) {
        cachedSettings = mergeWithDefaults(rows[0]);
        return cachedSettings;
      }

      const inserted = await query(
        `INSERT INTO studio_settings (
          id, studio_name, studio_tagline, studio_handle, studio_whatsapp,
          studio_email, studio_city, studio_hours, owner_notify_email,
          smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass
        )
        VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING
        RETURNING *`,
        [
          defaults.studio_name,
          defaults.studio_tagline,
          defaults.studio_handle,
          defaults.studio_whatsapp,
          defaults.studio_email,
          defaults.studio_city,
          defaults.studio_hours,
          defaults.owner_notify_email,
          defaults.smtp_host,
          defaults.smtp_port,
          defaults.smtp_secure,
          defaults.smtp_user,
          defaults.smtp_pass,
        ]
      );
      cachedSettings = mergeWithDefaults(inserted.rows[0] || defaults);
      return cachedSettings;
    } catch (err) {
      console.warn('[Settings] Gagal memuat studio_settings dari PostgreSQL:', err.message);
      cachedSettings = defaults;
      return cachedSettings;
    }
  }

  const store = readFallbackStore();
  if (!store.settings) {
    store.settings = defaults;
    writeFallbackStore(store);
  }
  cachedSettings = mergeWithDefaults(store.settings);
  return cachedSettings;
}

export function getInternalSettings() {
  if (!cachedSettings) {
    cachedSettings = getDefaultSettingsFromEnv();
  }
  return cachedSettings;
}

export function getPublicStudioSettings() {
  const s = getInternalSettings();
  return {
    name: s.studio_name,
    tagline: s.studio_tagline,
    handle: s.studio_handle,
    whatsapp: s.studio_whatsapp,
    email: s.studio_email,
    city: s.studio_city,
    hours: s.studio_hours,
  };
}

export function getAdminSettings() {
  const s = getInternalSettings();
  const hasPass = Boolean(s.smtp_pass && !isPlaceholder(s.smtp_pass));
  return {
    studio_name: s.studio_name,
    studio_tagline: s.studio_tagline,
    studio_handle: s.studio_handle,
    studio_whatsapp: s.studio_whatsapp,
    studio_email: s.studio_email,
    studio_city: s.studio_city,
    studio_hours: s.studio_hours,
    owner_notify_email: s.owner_notify_email,
    smtp_host: s.smtp_host,
    smtp_port: s.smtp_port,
    smtp_secure: s.smtp_secure,
    smtp_user: s.smtp_user,
    smtp_pass_configured: hasPass,
    smtp_pass_masked: hasPass
      ? `••••••••••••${s.smtp_pass.length > 4 ? s.smtp_pass.slice(-4) : ''}`
      : '',
    updated_at: s.updated_at,
  };
}

export async function updateSettings(payload = {}) {
  const current = getInternalSettings();

  const studioName =
    payload.studio_name !== undefined
      ? String(payload.studio_name).trim().slice(0, 120)
      : current.studio_name;
  const studioTagline =
    payload.studio_tagline !== undefined
      ? String(payload.studio_tagline).trim().slice(0, 160)
      : current.studio_tagline;
  const studioHandle =
    payload.studio_handle !== undefined
      ? String(payload.studio_handle).trim().slice(0, 80)
      : current.studio_handle;
  const studioWhatsapp =
    payload.studio_whatsapp !== undefined
      ? normalizeWhatsApp(payload.studio_whatsapp).slice(0, 40)
      : current.studio_whatsapp;
  const studioEmail =
    payload.studio_email !== undefined
      ? String(payload.studio_email).trim().slice(0, 160)
      : current.studio_email;
  const studioCity =
    payload.studio_city !== undefined
      ? String(payload.studio_city).trim().slice(0, 220)
      : current.studio_city;
  const studioHours =
    payload.studio_hours !== undefined
      ? String(payload.studio_hours).trim().slice(0, 120)
      : current.studio_hours;

  const ownerNotifyEmail =
    payload.owner_notify_email !== undefined
      ? String(payload.owner_notify_email).trim().slice(0, 160)
      : current.owner_notify_email;
  const smtpHost =
    payload.smtp_host !== undefined
      ? String(payload.smtp_host).trim().slice(0, 120) || 'smtp.gmail.com'
      : current.smtp_host;
  const smtpPort =
    payload.smtp_port !== undefined ? Number(payload.smtp_port) : current.smtp_port;
  const smtpSecure =
    payload.smtp_secure !== undefined ? Boolean(payload.smtp_secure) : current.smtp_secure;
  const smtpUser =
    payload.smtp_user !== undefined
      ? String(payload.smtp_user).trim().slice(0, 160)
      : current.smtp_user;

  let smtpPass = current.smtp_pass;
  if (payload.clear_smtp_pass === true) {
    smtpPass = '';
  } else if (typeof payload.smtp_pass === 'string' && payload.smtp_pass.trim() !== '') {
    const cleaned = smtpHost.toLowerCase().includes('gmail')
      ? payload.smtp_pass.replace(/\s+/g, '')
      : payload.smtp_pass.trim();
    smtpPass = cleaned.slice(0, 200);
  }

  if (!studioName) {
    throw new Error('Nama studio wajib diisi.');
  }
  if (!studioWhatsapp || studioWhatsapp.length < 9) {
    throw new Error('Nomor HP / WhatsApp tidak valid (minimal 9 digit angka, misal 081234567890).');
  }
  if (!studioEmail || !studioEmail.includes('@')) {
    throw new Error('Email kontak studio tidak valid.');
  }
  if (ownerNotifyEmail && !ownerNotifyEmail.includes('@')) {
    throw new Error('Email penerima notifikasi pemilik tidak valid.');
  }
  if (smtpUser && !smtpUser.includes('@')) {
    throw new Error('Email pengirim (SMTP User) tidak valid.');
  }
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
    throw new Error('Port SMTP tidak valid (contoh: 465 atau 587).');
  }

  const next = {
    studio_name: studioName,
    studio_tagline: studioTagline || 'PHOTO & VIDEO COMMERCIAL',
    studio_handle: studioHandle || '@malens.creative',
    studio_whatsapp: studioWhatsapp,
    studio_email: studioEmail,
    studio_city: studioCity || 'Indonesia',
    studio_hours: studioHours || 'Senin – Minggu · 08.00 – 21.00 WIB',
    owner_notify_email: ownerNotifyEmail,
    smtp_host: smtpHost,
    smtp_port: smtpPort,
    smtp_secure: smtpSecure,
    smtp_user: smtpUser,
    smtp_pass: smtpPass,
    updated_at: new Date().toISOString(),
  };

  if (isPostgresConnected()) {
    const { rows } = await query(
      `INSERT INTO studio_settings (
        id, studio_name, studio_tagline, studio_handle, studio_whatsapp,
        studio_email, studio_city, studio_hours, owner_notify_email,
        smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, updated_at
      )
      VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW())
      ON CONFLICT (id) DO UPDATE SET
        studio_name = EXCLUDED.studio_name,
        studio_tagline = EXCLUDED.studio_tagline,
        studio_handle = EXCLUDED.studio_handle,
        studio_whatsapp = EXCLUDED.studio_whatsapp,
        studio_email = EXCLUDED.studio_email,
        studio_city = EXCLUDED.studio_city,
        studio_hours = EXCLUDED.studio_hours,
        owner_notify_email = EXCLUDED.owner_notify_email,
        smtp_host = EXCLUDED.smtp_host,
        smtp_port = EXCLUDED.smtp_port,
        smtp_secure = EXCLUDED.smtp_secure,
        smtp_user = EXCLUDED.smtp_user,
        smtp_pass = EXCLUDED.smtp_pass,
        updated_at = NOW()
      RETURNING *`,
      [
        next.studio_name,
        next.studio_tagline,
        next.studio_handle,
        next.studio_whatsapp,
        next.studio_email,
        next.studio_city,
        next.studio_hours,
        next.owner_notify_email,
        next.smtp_host,
        next.smtp_port,
        next.smtp_secure,
        next.smtp_user,
        next.smtp_pass,
      ]
    );
    cachedSettings = mergeWithDefaults(rows[0] || next);
  } else {
    const store = readFallbackStore();
    store.settings = next;
    writeFallbackStore(store);
    cachedSettings = next;
  }

  return getAdminSettings();
}
