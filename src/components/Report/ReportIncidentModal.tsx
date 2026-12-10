import { getPublicAvatar } from '../Profile/PublicAvatar';
import { COMMUNITY_CATEGORIES, MAX_MEDIA_BYTES, MEDIA_TYPES } from '../../../server/src/community';
import { CategoryBadge } from '../Network/Categories';
import { encodeAttachment, publishIncident } from '../../services/communityClient';
import { LeafletMap } from '../Map/LeafletMap';
import React, { useRef, useState } from 'react';
import { useIncidents } from '../../context/IncidentContext';
import type { UserProfile } from '../../types';
import { IncidentCategory, RiskLevel } from '../../types';
import { DISTRICT_APPROX_COORDS, PERU_DISTRICTS } from '../../data/demoData';
import {
  AlertTriangle,
  ShieldAlert,
  MapPin,
  Calendar,
  Clock,
  FileText,
  CheckCircle2,
  Lock,
  EyeOff
} from 'lucide-react';

interface ReportIncidentModalProps {
  isOpen: boolean;
  currentUser: UserProfile | null;
  onClose: () => void;
  onPublished?: (id: string) => void;
  initialCoords?: { lat: number; lng: number } | null;
}

export const ReportIncidentModal: React.FC<ReportIncidentModalProps> = ({
  isOpen,
  currentUser,
  onClose,
  onPublished,
  initialCoords = null
}) => {
  const { upsertIncident } = useIncidents();

  const [category, setCategory] = useState<IncidentCategory>('asalto');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medio');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [district, setDistrict] = useState(currentUser?.district || 'Lima (Cercado)');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(initialCoords);
  const [showPicker, setShowPicker] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [posting, setPosting] = useState(false);
  const requestId = useRef<string | null>(null);
  const [evidenceNote, setEvidenceNote] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Tu dispositivo o navegador no soporta GPS.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setGpsLoading(false);
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      err => {
        setGpsLoading(false);
        setErrorMsg('No se pudo acceder a tu ubicación GPS. Puedes indicar la calle o seleccionar en el mapa.');
      },
      { timeout: 7000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim() || !description.trim() || !district) {
      setErrorMsg('Por favor completa el título, descripción y distrito del incidente.');
      return;
    }

    if (description.length < 15) {
      setErrorMsg('La descripción debe ser informativa y clara (mínimo 15 caracteres).');
      return;
    }

    if (!coords) {
      setErrorMsg('Marca la ubicación del incidente en el mapa o usa el GPS.');
      return;
    }

    setPosting(true);
    try {
      requestId.current ??= crypto.randomUUID();
      const { incident } = await publishIncident({
        id: requestId.current, category, riskLevel, title, description, date, time, district,
        approxLocation: { ...coords, address: address.trim() },
        evidenceNote: evidenceNote.trim() || undefined,
        reportedByRole: currentUser?.userType === 'peaton' ? 'Peatón'
          : currentUser?.userType === 'conductor' ? 'Conductor'
          : currentUser?.userType === 'comerciante' ? 'Comerciante' : 'Ciudadano',
        avatar: getPublicAvatar(currentUser?.uid),
        media: await Promise.all(files.map(encodeAttachment))
      });
      upsertIncident(incident);
      setSubmittedId(incident.id);
      requestId.current = null;
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'No se pudo publicar el incidente.');
    } finally {
      setPosting(false);
    }
  };

  const handleResetAndClose = () => {
    requestId.current = null;
    setSubmittedId(null);
    setFiles([]);
    setCoords(initialCoords);
    setShowPicker(false);
    setTitle('');
    setDescription('');
    setAddress('');
    setEvidenceNote('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="report-sheet absolute inset-0 z-30 flex flex-col overflow-hidden overscroll-none bg-white">
      <div className="flex h-full min-w-0 w-full flex-col overflow-hidden bg-white">
        {/* Modal Header */}
        <div className="bg-[#0B1F3A] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Registrar nuevo incidente</h3>
              <p className="text-xs text-blue-200">Se publicará con tu alias de Red</p>
            </div>
          </div>

        </div>

        {/* Success Confirmation Screen */}
        {submittedId ? (
          <div className="min-h-0 overflow-y-auto p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Reporte registrado con éxito
              </span>
              <h4 className="font-extrabold text-xl text-slate-900 mt-2">Incidente publicado</h4>
              <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                Tu reporte ha ingresado con estado <strong className="text-amber-700">“Pendiente de validación”</strong>. Los moderadores comunitarios revisarán la información para proteger a todos.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-600 text-left space-y-2 border border-slate-200">
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <Lock className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Ubicación aproximada</span>
              </div>
              <p className="text-[11px] text-slate-500">
                La ubicación pública se muestra de manera <strong>aproximada</strong> para resguardar la identidad del denunciante y las víctimas.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              {onPublished && <button type="button" onClick={() => { handleResetAndClose(); onPublished(submittedId); }}
                className="w-full rounded-xl bg-[#0077B6] px-4 py-3 text-sm font-semibold text-white">Ver publicación en Red</button>}
              <button
                onClick={handleResetAndClose}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition-all"
              >
                Entendido y volver al mapa
              </button>
            </div>
          </div>
        ) : (
          /* Form Content */
          <form aria-busy={posting} onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden overscroll-none touch-pan-y p-4">
            {/* Privacy Alert Reminder */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-blue-900">
              <EyeOff className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Política de privacidad comunitaria</p>
                <p className="text-[11px] text-blue-800/90">
                  No menciones nombres propios ni datos personales. La geolocalización pública será aproximada.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-center gap-2" role="alert">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Categoría del incidente *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COMMUNITY_CATEGORIES.map(value => <button type="button" key={value}
                  onClick={() => setCategory(value)} aria-pressed={category === value}
                  className="min-h-11 rounded-xl border border-slate-200 aria-pressed:border-[#0077B6] aria-pressed:bg-[#CAF0F8]">
                  <CategoryBadge category={value} />
                </button>)}
              </div>
            </div>

            {/* Risk level selection */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Nivel de riesgo estimado *
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRiskLevel('informativo')}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold text-center transition-all ${
                    riskLevel === 'informativo'
                      ? 'border-blue-600 bg-blue-50 text-blue-800 ring-2 ring-blue-500/20'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  🔵 Informativo
                </button>
                <button
                  type="button"
                  onClick={() => setRiskLevel('medio')}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold text-center transition-all ${
                    riskLevel === 'medio'
                      ? 'border-amber-600 bg-amber-50 text-amber-800 ring-2 ring-amber-500/20'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  🟡 Riesgo medio
                </button>
                <button
                  type="button"
                  onClick={() => setRiskLevel('alto')}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold text-center transition-all ${
                    riskLevel === 'alto'
                      ? 'border-red-600 bg-red-50 text-red-800 ring-2 ring-red-500/20'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  🔴 Riesgo alto
                </button>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Título breve del reporte *
              </label>
              <input
                type="text"
                placeholder="Ejemplo: Arrebato de celulares por sujetos en moto"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
                required
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Descripción del suceso (sin datos personales de víctimas) *
              </label>
              <textarea
                placeholder="Describe cómo ocurrió, características generales de los involucrados o de la vía, sin incluir nombres ni datos identificables..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                required
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Date and Time row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Fecha</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full text-xs pl-8 pr-2.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Hora aproximada</label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full text-xs pl-8 pr-2.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* District & Location */}
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Distrito *</label>
                <select
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {PERU_DISTRICTS.filter(d => d !== 'Todos los distritos').map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Avenida o punto de referencia
                </label>
                <input
                  type="text"
                  placeholder="Ej. Cruce de Av. Túpac Amaru con México"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold">{coords ? 'Ubicación seleccionada' : 'Ubicación del incidente *'}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setShowPicker(value => !value)} aria-expanded={showPicker}
                  className="min-h-11 rounded-lg bg-blue-100 px-3 text-xs font-semibold text-blue-900">
                  {showPicker ? 'Cerrar selector' : 'Marcar en el mapa'}
                </button>
                <button type="button" onClick={handleUseGps} disabled={gpsLoading}
                  className="min-h-11 rounded-lg bg-blue-100 px-3 text-xs font-semibold text-blue-900">
                  {gpsLoading ? 'Obteniendo ubicación…' : 'Usar mi GPS'}
                </button>
              </div>
              {showPicker && <LeafletMap incidents={[]} selectedIncident={null} zoom={14}
                center={[(coords ?? DISTRICT_APPROX_COORDS[district])?.lat ?? -12.055, (coords ?? DISTRICT_APPROX_COORDS[district])?.lng ?? -77.035]}
                isPickingLocation pickedCoords={coords} onPickCoordinate={setCoords} showLegend={false} className="h-52 w-full rounded-lg" />}
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-bold">Fotos o videos (opcional)</span>
              <input type="file" multiple accept={MEDIA_TYPES.join(',')} disabled={posting}
                className="block w-full rounded-xl border border-slate-200 p-2"
                onChange={event => {
                  const selected = Array.from(event.currentTarget.files ?? []);
                  if (selected.length > 2 || selected.some(file => !MEDIA_TYPES.some(type => type === file.type)) ||
                      selected.reduce((total, file) => total + file.size, 0) > MAX_MEDIA_BYTES) {
                    event.currentTarget.value = '';
                    setFiles([]);
                    setErrorMsg('Elige hasta dos archivos JPG, PNG, WebP, MP4 o WebM de 5 MB en total.');
                    return;
                  }
                  setFiles(selected);
                  setErrorMsg('');
                }} />
              <span className="block text-slate-600">Hasta dos archivos y 5 MB en total. Evita mostrar rostros, documentos o datos personales.</span>
            </label>

            {/* Evidence attachment with strict warning */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Nota de evidencia / referencia comunitaria (opcional)
              </label>
              <input
                type="text"
                placeholder="Ej. Registrado por cámaras vecinales / patrulla alertada"
                value={evidenceNote}
                onChange={e => setEvidenceNote(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                ⚠️ Por disposición legal y resguardo cívico, no está permitido adjuntar fotos con rostros de menores ni documentos de identidad.
              </p>
            </div>

            {/* Buttons */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleResetAndClose} disabled={posting}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="submit" disabled={posting || gpsLoading}
                className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all"
              >
                {posting ? 'Publicando…' : 'Enviar reporte ciudadano'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
