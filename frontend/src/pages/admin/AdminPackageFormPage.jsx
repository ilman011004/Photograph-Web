import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminPackageFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();

  const existing = isEdit
    ? overview.packages.find((p) => String(p.id) === String(id))
    : null;

  const defaultCat = searchParams.get('category') || overview.services[0]?.slug || 'graduation';

  const [form, setForm] = useState({
    category_slug: defaultCat,
    name: '',
    tier_type: 'photo',
    tier_label: 'Photo Session',
    tagline: '',
    price: '',
    price_note: '',
    is_popular: false,
    featuresText: '1 Jam\nPose Unlimited\nFoto Edited 35',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        category_slug: existing.category_slug || defaultCat,
        name: existing.name || '',
        tier_type: existing.tier_type || 'photo',
        tier_label: existing.tier_label || '',
        tagline: existing.tagline || '',
        price: String(existing.price ?? 0),
        price_note: existing.price_note || '',
        is_popular: Boolean(existing.is_popular),
        featuresText: Array.isArray(existing.features) ? existing.features.join('\n') : '',
      });
    }
  }, [existing, defaultCat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        category_slug: form.category_slug,
        name: form.name,
        tier_type: form.tier_type,
        tier_label: form.tier_label,
        tagline: form.tagline,
        price: Number(form.price),
        price_note: form.price_note,
        is_popular: form.is_popular,
        features: form.featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (isEdit) {
        const updated = await api.adminUpdatePackage(id, payload);
        await reloadAll();
        setFlashMessage(`Paket "${updated.name}" berhasil diperbarui.`);
      } else {
        const created = await api.adminCreatePackage(payload);
        await reloadAll();
        setFlashMessage(`Paket baru "${created.name}" berhasil ditambahkan.`);
      }
      navigate('/admin?tab=paket');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan paket.');
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && overview.packages.length > 0 && !existing) {
    return (
      <div className="admin-subpage-card">
        <p style={{ marginBottom: '1rem' }}>Data paket tidak ditemukan.</p>
        <Link to="/admin?tab=paket" className="btn btn-white btn-sm">
          Kembali ke Daftar Paket
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-subpage-wrap">
      <Link to="/admin?tab=paket" className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Daftar Paket</span>
      </Link>

      <div className="admin-subpage-card">
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 4 }}>
          {isEdit ? `Edit Paket: ${existing?.name || ''}` : 'Tambah Paket Baru'}
        </h2>
        <p style={{ fontSize: '0.84rem', color: '#9a9a9a', marginBottom: '1.5rem' }}>
          Tulis rincian fitur paket 1 baris per poin (contoh: 1 Jam, Pose Unlimited, Foto Edited 35).
        </p>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-2col">
            <div className="form-field">
              <label>Kategori Layanan *</label>
              <select
                className="input-control"
                value={form.category_slug}
                disabled={isEdit}
                onChange={(e) => setForm({ ...form, category_slug: e.target.value })}
              >
                {overview.services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Nama Paket *</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Paket 1 / Paket 2"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label>Jenis Produksi</label>
              <select
                className="input-control"
                value={form.tier_type}
                onChange={(e) => {
                  const t = e.target.value;
                  setForm({
                    ...form,
                    tier_type: t,
                    tier_label:
                      t === 'video'
                        ? 'Video Commercial'
                        : t === 'combo'
                        ? 'Combo Photo & Video'
                        : 'Photo Session',
                  });
                }}
              >
                <option value="photo">Photo</option>
                <option value="combo">Combo Photo &amp; Video</option>
                <option value="video">Video Commercial</option>
              </select>
            </div>

            <div className="form-field">
              <label>Label Tipe</label>
              <input
                type="text"
                className="input-control"
                value={form.tier_label}
                onChange={(e) => setForm({ ...form, tier_label: e.target.value })}
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label>Harga (IDR) *</label>
              <input
                type="number"
                className="input-control"
                placeholder="550000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label>Durasi / Keterangan Singkat</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Durasi 1 Jam 30 Menit"
                value={form.price_note}
                onChange={(e) => setForm({ ...form, price_note: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Deskripsi Singkat (Opsional)</label>
            <input
              type="text"
              className="input-control"
              placeholder="Cocok untuk sesi personal atau keluarga"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Rincian / Fitur Paket (1 baris = 1 poin) *</label>
            <textarea
              rows={5}
              className="input-control"
              placeholder={'1 Jam\nPose Unlimited\nFoto Edited 35'}
              value={form.featuresText}
              onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
              required
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.84rem',
              marginBottom: '1.25rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={form.is_popular}
              onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
            />
            <span>Tandai sebagai Paket Populer (kartu highlight hitam)</span>
          </label>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-white" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Paket'}</span>
            </button>
            <Link to="/admin?tab=paket" className="btn btn-outline-white">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
