import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { api } from '../../services/api';

export default function ImageUploadField({ label, value, onChange, onError }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.adminUploadImage(file);
      onChange(res.url);
    } catch (err) {
      if (onError) onError(err.message || 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="form-field">
      <label>{label}</label>
      <div className="upload-box-wrap">
        <label className="upload-dropzone">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
          />
          <div className="upload-preview-thumb">
            {value ? <img src={value} alt="Preview" /> : <Upload size={18} color="#888" />}
          </div>
          <div className="upload-dropzone-text">
            <strong>
              <Upload size={14} />
              <span>
                {uploading
                  ? 'Mengunggah foto...'
                  : value
                  ? 'Foto terunggah — klik untuk ganti'
                  : 'Upload Foto dari Perangkat'}
              </span>
            </strong>
            <span>Pilih file JPG, PNG, atau WebP (maks. 10 MB)</span>
          </div>
        </label>
      </div>
    </div>
  );
}
