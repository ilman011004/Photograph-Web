import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../services/api';

function parseDuration(dur) {
  if (!dur) return 60;
  const [m, s] = dur.split(':').map(Number);
  if (!Number.isNaN(m) && !Number.isNaN(s)) return m * 60 + s;
  return 60;
}

function fmtSec(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

export default function LightboxModal({ item, list, studio, onClose, onNavigate, onOrderSimilar }) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const isVideo = item?.media_type === 'video';
  const totalSec = parseDuration(item?.duration);

  useEffect(() => {
    setElapsed(0);
    setPlaying(true);
  }, [item?.id]);

  useEffect(() => {
    if (!item || !isVideo || !playing) return undefined;
    const t = setInterval(() => {
      setElapsed((prev) => (prev + 1 >= totalSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(t);
  }, [item, isVideo, playing, totalSec]);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'ArrowLeft') onNavigate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose, onNavigate]);

  if (!item) return null;

  const pct = totalSec > 0 ? (elapsed / totalSec) * 100 : 0;
  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya tertarik konsep "${item.title}" (${item.category_label} - ${isVideo ? 'Video Commercial' : 'Photo'}).`
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Tutup">
          <X size={18} />
        </button>

        <div className="lightbox-media">
          <img src={item.image_url} alt={item.title} />

          {list.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox-nav prev"
                onClick={() => onNavigate(-1)}
                aria-label="Sebelumnya"
              >
                <ChevronLeft size={19} />
              </button>
              <button
                type="button"
                className="lightbox-nav next"
                onClick={() => onNavigate(1)}
                aria-label="Berikutnya"
              >
                <ChevronRight size={19} />
              </button>
            </>
          )}

          {isVideo && (
            <div className="lightbox-video-bar">
              <button
                type="button"
                className="btn btn-white btn-sm"
                style={{ padding: '0.45rem 0.65rem' }}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <div
                className="video-track"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                  setElapsed(Math.floor(ratio * totalSec));
                }}
              >
                <div className="video-track-fill" style={{ width: `${pct}%` }} />
              </div>
              <span style={{ fontSize: '0.78rem', fontVariantNumeric: 'tabular-nums' }}>
                {fmtSec(elapsed)} / {item.duration || '01:00'}
              </span>
            </div>
          )}
        </div>

        <div className="lightbox-body">
          <div style={{ maxWidth: 540 }}>
            <div style={{ fontSize: '0.74rem', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
              {item.category_label} · {isVideo ? 'Video Commercial' : 'Photography'} · {item.location}
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', marginBottom: 6 }}>
              {item.title}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#c4c4c4', marginBottom: 6 }}>{item.description}</p>
            <div style={{ fontSize: '0.78rem', color: '#8a8a8a' }}>
              Klien: {item.client_name} · {item.specs}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 210 }}>
            <button type="button" className="btn btn-white btn-block" onClick={() => onOrderSimilar(item)}>
              Pesan Kategori Ini
            </button>
            <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-outline-white btn-block">
              <MessageCircle size={15} />
              <span>Tanya via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
