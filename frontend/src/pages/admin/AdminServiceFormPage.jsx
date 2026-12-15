import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '../../services/api';
import ImageUploadField from './ImageUploadField';

export default function AdminServiceFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();

  const existing = isEdit
    ? overview.services.find((s) => String(s.id) === String(id))
    : null;

  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    description: '',
    starting_price: '1500000',
    mediaTypesText: 'Photo, Video Commercial',
    image_url: '',
    highlightsText:
      'Fotografer & videografer profesional\nRetouching warna & hitam-putih\nDelivery cloud high-res',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name || '',
        subtitle: existing.subtitle || '',
        description: existing.description || '',
        starting_price: String(existing.starting_price ?? 0),
        mediaTypesText: Array.isArray(existing.media_types)
          ? existing.media_types.join(', ')
          : '',
        image_url: existing.image_url || '',
        highlightsText: Array.isArray(existing.highlights)
          ? existing.highlights.join('\n')
          : '',
      });
    }
  }, [existing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.image_url) {
      setError('Silakan upload foto layanan terlebih dahulu.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        subtitle: form.subtitle,
        description: form.description,
        starting_price: Number(form.starting_price),
        media_types: form.mediaTypesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        image_url: form.image_url,
        banner_url: form.image_url,
        highlights: form.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (isEdit) {
        const updated = await api.adminUpdateService(id, payload);
        await reloadAll();
        setFlashMessage(`Layanan "${updated.name}" berhasil diperbarui.`);
      } else {
        const created = await api.adminCreateService(payload);
        await reloadAll();
        setFlashMessage(`Layanan baru "${created.name}" berhasil ditambahkan.`);
      }
      navigate('/admin?tab=layanan');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan layanan.');
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && overview.services.length > 0 && !existing) {
    return (
      <div className="admin-subpage-card">
        <p style={{ marginBottom: '1rem' }}>Data layanan tidak ditemukan.</p>
        <Link to="/admin?tab=layanan" className="btn btn-white btn-sm">
          Kembali ke Daftar Layanan
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-subpage-wrap">
      <Link to="/admin?tab=layanan" className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Daftar Layanan</span>
      </Link>

      <div className="admin-subpage-card">
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 4 }}>
          {isEdit ? `Edit Layanan: ${existing?.name || ''}` : 'Tambah Layanan Baru'}
        </h2>
        <p style={{ fontSize: '0.84rem', color: '#9a9a9a', marginBottom: '1.5rem' }}>
          {isEdit
            ? 'Perbarui detail layanan, harga mulai, atau foto banner di bawah ini.'
            : 'Layanan baru akan otomatis muncul di Beranda, halaman Layanan, Portfolio, dan opsi Booking.'}
        </p>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-2col">
            <div className="form-field">
              <label>Nama Layanan *</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Company Profile / Maternity"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label>Harga Mulai (IDR) *</label>
              <input
                type="number"
                className="input-control"
                value={form.starting_price}
                onChange={(e) => setForm({ ...form, starting_price: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label>Subtitle Singkat</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Corporate Photo & Commercial Film"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label>Jenis Media (pisah koma)</label>
              <input
                type="text"
                className="input-control"
                placeholder="Photo, Video Commercial"
                value={form.mediaTypesText}
                onChange={(e) => setForm({ ...form, mediaTypesText: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Deskripsi Layanan *</label>
            <textarea
              rows={3}
              className="input-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <ImageUploadField
            label="Upload Foto Utama / Banner Layanan *"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
            onError={setError}
          />

          <div className="form-field">
            <label>Poin Keunggulan (1 baris = 1 poin)</label>
            <textarea
              rows={4}
              className="input-control"
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-white" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Layanan'}</span>
            </button>
            <Link to="/admin?tab=layanan" className="btn btn-outline-white">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
