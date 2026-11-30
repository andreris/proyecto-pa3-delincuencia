import { useState } from 'react';
import { LocateFixed, Share2 } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { DEMO_TRUSTED_CONTACTS } from '../../data/demoData';
import { TrustedContactsView } from '../SOS/TrustedContactsView';

function whatsappNumber(phone: string) {
  const digits = phone.replace(/[^0-9]/g, '');
  return /^9\d{8}$/.test(digits) ? '51' + digits : digits;
}

export function ShareLocation() {
  const { trustedContacts } = useIncidents();
  const [expanded, setExpanded] = useState(false);
  const [manage, setManage] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState('');
  const recipients = trustedContacts.filter(contact => {
    const number = whatsappNumber(contact.phone);
    return /^[1-9]\d{7,14}$/.test(number) && !DEMO_TRUSTED_CONTACTS.some(sample => whatsappNumber(sample.phone) === number);
  });

  function locate() {
    setLocation('');
    setMessage('');
    if (!navigator.geolocation) {
      setMessage('Este navegador no permite obtener tu ubicación.');
      return;
    }
    setPending(true);
    navigator.geolocation.getCurrentPosition(({coords}) => {
      setPending(false);
      setLocation('Mi ubicación actual: https://maps.google.com/?q=' + coords.latitude + ',' + coords.longitude);
    }, error => {
      setPending(false);
      setMessage(error.code === 1 ? 'Permite el acceso a tu ubicación en el navegador y vuelve a intentarlo.' : 'No pudimos obtener tu ubicación. Inténtalo de nuevo.');
    }, {enableHighAccuracy: true, timeout: 12000});
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-4">
    <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="flex w-full items-center gap-3 text-left text-sm font-bold">
      <Share2 size={19} className="shrink-0 text-blue-700"/>Compartir ubicación con mis contactos de emergencia
    </button>
    {expanded && <div className="mt-3 space-y-3 text-sm">
      {recipients.length ? <>
        <p className="text-slate-600">Obtén tu ubicación y elige a quién enviarla por WhatsApp.</p>
        <button type="button" disabled={pending} onClick={locate} className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-60">
          <LocateFixed size={16}/>{pending ? 'Buscando ubicación…' : location ? 'Actualizar ubicación' : 'Obtener mi ubicación'}
        </button>
        {location && recipients.map(contact => <a key={contact.id} target="_blank" rel="noopener noreferrer"
          href={'https://wa.me/' + whatsappNumber(contact.phone) + '?text=' + encodeURIComponent(location)}
          className="block rounded-xl border border-slate-200 p-3 font-semibold">{contact.name}<span className="block text-xs font-normal text-slate-600">{contact.phone} · Abrir WhatsApp</span></a>)}
      </> : <p className="text-slate-600">Añade tu contacto de emergencia o edita un número de ejemplo para compartir tu ubicación.</p>}
      {message && <p role="status">{message}</p>}
      <button type="button" aria-expanded={manage} onClick={() => setManage(!manage)} className="py-2 font-semibold text-blue-700">{manage ? 'Cerrar gestión de contactos' : 'Gestionar contactos'}</button>
      {manage && <TrustedContactsView/>}
    </div>}
  </section>;
}
