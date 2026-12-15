import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../services/api';

export default function WhatsAppWidget() {
  const { studio } = useCatalog();
  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya ingin konsultasi paket Photo & Video Commercial.`
  );

  return (
    <a href={waHref} target="_blank" rel="noreferrer" className="wa-float">
      <MessageCircle size={18} />
      <span>WhatsApp</span>
    </a>
  );
}
