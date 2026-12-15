import React from 'react';
import { X, Check, MessageCircle, Copy } from 'lucide-react';
import { formatRupiah, buildWhatsAppUrl, formatBookingWhatsAppMessage } from '../services/api';

export default function ReceiptModal({ booking, studio, onClose }) {
  if (!booking) return null;

  const waMessage = formatBookingWhatsAppMessage(booking);
  const waHref = buildWhatsAppUrl(studio.whatsapp, waMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      alert('Ringkasan pesanan berhasil disalin.');
    } catch {
      // Abaikan jika browser memblokir clipboard
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box light">
        <button
          type="button"
          className="modal-close-btn"
          style={{ background: '#f0f0f0', color: '#141414', borderColor: '#d4d4d4' }}
          onClick={onClose}
          aria-label="Tutup"
        >
          <X size={17} />
        </button>

        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            background: '#141414',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <Check size={22} />
        </div>

        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 6 }}>
          Pesanan Berhasil Disimpan
        </h3>
        <p style={{ fontSize: '0.88rem', color: '#555', marginBottom: '1.25rem' }}>
          Jadwal Anda telah masuk ke sistem kami. Anda dapat melanjutkannya ke WhatsApp untuk
          konfirmasi cepat bersama tim produser.
        </p>

        <div
          style={{
            background: '#f5f5f5',
            border: '1px solid #e0e0e0',
            borderRadius: 8,
            padding: '1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            fontSize: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>Kode Booking</span>
            <strong>{booking.booking_code}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>Nama</span>
            <strong>{booking.customer_name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>Kategori</span>
            <strong>{booking.category_label}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>Paket</span>
            <strong>{booking.package_name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#666' }}>Tanggal &amp; Lokasi</span>
            <strong>
              {String(booking.event_date).slice(0, 10)} · {booking.location}
            </strong>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '0.55rem',
              borderTop: '1px dashed #ccc',
            }}
          >
            <span>Estimasi Total</span>
            <strong>{formatRupiah(booking.estimated_total)}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-black btn-block">
            <MessageCircle size={16} />
            <span>Konfirmasi ke WhatsApp</span>
          </a>
          <button type="button" className="btn btn-outline-black btn-block" onClick={handleCopy}>
            <Copy size={15} />
            <span>Salin Ringkasan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
