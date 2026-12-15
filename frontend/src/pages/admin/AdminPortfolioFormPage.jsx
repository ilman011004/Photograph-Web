import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '../../services/api';
import ImageUploadField from './ImageUploadField';

export default function AdminPortfolioFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();

  const existing = isEdit
    ? overview.portfolio.find((p) => String(p.id) === String(id))
    : null;

  const defaultCat = searchParams.get('category') || overview.services[0]?.slug || 'wedding';

  const [form, setForm] = useState({
    title: '',
    category_slug: defaultCat,
    media_type: 'photo',
    image_url: '',
    client_name: '',
    location: '',
    duration: '01:30',
    specs: '4K Digital Production',
    description: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title || '',
        category_slug: existing.category_slug || defaultCat,
        media_type: existing.media_type || 'photo',
        image_url: existing.image_url || '',
        client_name: existing.client_name || '',
        location: existing.location || '',
        duration: existing.duration || '01:30',
        specs: existing.specs || '',
        description: existing.description || '',
      });
    }
  }, [existing, defaultCat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.image_url) {
      setError('Silakan upload foto karya atau thumbnail video terlebih dahulu.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        duration: form.media_type === 'video' ? form.duration : null,
      };

      if (isEdit) {
        const updated = await api.adminUpdatePortfolio(id, payload);
        await reloadAll();
        setFlashMessage(`Portofolio "${updated.title}" berhasil diperbarui.`);
      } else {
        const created = await api.adminCreatePortfolio(payload);
        await reloadAll();
        setFlashMessage(
          `Portofolio "${created.title}" berhasil ditambahkan ke kategori ${created.category_label}.`
        );
      }
      navigate('/admin?tab=portofolio');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan portofolio.');
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && overview.portfolio.length > 0 && !existing) {
    return (
      <div className="admin-subpage-card">
        <p style={{ marginBottom: '1rem' }}>Item portofolio tidak ditemukan.</p>
        <Link to="/admin?tab=portofolio" className="btn btn-white btn-sm">
          Kembali ke Daftar Portofolio
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-subpage-wrap">
      <Link to="/admin?tab=portofolio" className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Daftar Portofolio</span>
      </Link>

      <div className="admin-subpage-card">
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 4 }}>
          {isEdit ? `Edit Portofolio: ${existing?.title || ''}` : 'Tambah Portofolio Baru'}
        </h2>
        <p style={{ fontSize: '0.84rem', color: '#9a9a9a', marginBottom: '1.5rem' }}>
          Upload foto karya atau thumbnail video commercial untuk ditampilkan di galeri kategori.
        </p>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Judul Karya *</label>
            <input
              type="text"
              className="input-control"
              placeholder="Contoh: Intimate Wedding Bali"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label>Kategori *</label>
              <select
                className="input-control"
                value={form.category_slug}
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
              <label>Media *</label>
              <select
                className="input-control"
                value={form.media_type}
                onChange={(e) => setForm({ ...form, media_type: e.target.value })}
              >
                <option value="photo">Photo</option>
                <option value="video">Video Commercial</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Upload Foto Karya / Thumbnail Video *"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
            onError={setError}
          />

          <div className="form-2col">
            <div className="form-field">
              <label>Nama Klien</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Andi & Sari"
                value={form.client_name}
                onChange={(e) => setForm({ ...form, client_name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label>Lokasi</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: Bromo / Surabaya"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label>Spesifikasi Kamera / Produksi</label>
              <input
                type="text"
                className="input-control"
                placeholder="Contoh: 50mm f/1.4 · Natural Light"
                value={form.specs}
                onChange={(e) => setForm({ ...form, specs: e.target.value })}
              />
            </div>

            {form.media_type === 'video' && (
              <div className="form-field">
                <label>Durasi Video</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="01:30"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="form-field">
            <label>Deskripsi Singkat</label>
            <textarea
              rows={3}
              className="input-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-white" disabled={saving}>
              <Save size={15} />
              <span>
                {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Portofolio'}
              </span>
            </button>
            <Link to="/admin?tab=portofolio" className="btn btn-outline-white">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
