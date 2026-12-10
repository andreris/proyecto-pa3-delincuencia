import { useEffect, useId, useRef, useState } from 'react';
import { LocateFixed, MapPin, MessageCircle, RefreshCw, Share2, Flag, UserRound, ChevronDown, ShieldAlert } from 'lucide-react';
import { COMMUNITY_CATEGORIES, FLAG_REASONS } from '../../../server/src/community';
import { useIncidents } from '../../context/IncidentContext';
import { communityMediaUrl, getCommunityDetails, sendCommunityActivity, type CommunityDetails } from '../../services/communityClient';
import type { IncidentReport } from '../../types';
import { CategoryBadge, matchesCategories } from './Categories';
import { NETWORK_EXAMPLES } from './networkExamples';

const formatDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' });
const action = 'inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#0077B6] hover:bg-sky-50 disabled:opacity-50';
type Coords = { lat: number; lng: number };

function dateLabel(date: string) {
  const time = Date.parse(date);
  return Number.isFinite(time) ? formatDate.format(time) : 'Fecha no disponible';
}

function distanceKm(a: Coords, b: Coords) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(h, 1)));
}

function NetworkPost({ item, focused, onMap }: {
  item: IncidentReport;
  focused: boolean;
  onMap: (item: IncidentReport) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [details, setDetails] = useState<CommunityDetails | null>(null);
  const [expanded, setExpanded] = useState(focused);
  const [refresh, setRefresh] = useState(0);
  const [kind, setKind] = useState<'comment' | 'update' | 'flag'>('comment');
  const [message, setMessage] = useState('');
  const [flagReason, setFlagReason] = useState<string>(FLAG_REASONS[0]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (focused) root.current?.scrollIntoView({ block: 'start' });
  }, [focused]);

  useEffect(() => {
    if ((!expanded && !item.communityHasMedia) || item.isDemo) return;
    const controller = new AbortController();
    getCommunityDetails(item.id, AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]))
      .then(setDetails)
      .catch(() => {
        if (!controller.signal.aborted && expanded) setError('No se pudo cargar la conversación.');
      });
    return () => controller.abort();
  }, [item.id, item.isDemo, item.communityHasMedia, expanded, refresh]);

  async function share() {
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({ incidente: item.id }).toString();
    url.hash = '';
    try {
      if (navigator.share) await navigator.share({ title: item.title, url: url.href });
      else {
        await navigator.clipboard.writeText(url.href);
        setNotice('Enlace copiado.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setNotice('No se pudo compartir el enlace.');
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await sendCommunityActivity(item.id, kind, kind === 'flag' ? flagReason : message);
      setNotice(kind === 'flag' ? 'Denuncia enviada.' : kind === 'update' ? 'Actualización publicada.' : 'Comentario publicado.');
      setMessage('');
      setKind('comment');
      setRefresh(value => value + 1);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo enviar.');
    } finally {
      setBusy(false);
    }
  }

  const address = item.approxLocation.address;
  const locationLabel = !address || address.toLowerCase().includes(item.district.toLowerCase())
    ? address || item.district
    : `${address} · ${item.district}`;
  const author = item.communityAuthor || (item.source === 'rpp' ? 'RPP Noticias' : item.source === 'x' ? 'Fuente externa · X' : item.reportedByRole);
  return <article ref={root} className={`scroll-mt-3 space-y-3 rounded-2xl border bg-white p-3.5 break-words ${focused ? 'border-[#0077B6]' : 'border-slate-200'}`}>
    <div className="flex items-center gap-2.5">
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#CAF0F8] text-[#03045E]" aria-hidden>
        {item.communityAvatar ? <img src={item.communityAvatar} alt="" className="size-10 rounded-full object-cover" /> : <UserRound size={19} />}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-[#011638]">{author}</p>
        <time className="block text-xs text-slate-600" dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <CategoryBadge category={item.category} />
      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${item.status === 'Verificado' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
        {item.status === 'Verificado' ? 'Verificado' : 'Reporte comunitario'}
      </span>
    </div>
    <div className="space-y-1">
      <h2 className="font-bold leading-snug text-[#011638]">{item.title}</h2>
      <p className="whitespace-pre-wrap text-sm text-slate-700">{item.description}</p>
      <p className="flex items-start gap-1 text-xs text-slate-600"><MapPin size={14} className="shrink-0" />
        {locationLabel}
      </p>
    </div>
    {details?.media.map((type, index) => type.startsWith('image/')
      ? <img key={index} src={communityMediaUrl(item.id, index)} alt={`Foto del incidente ${index + 1}`} loading="lazy" className="max-h-60 w-full rounded-xl bg-slate-100 object-contain" />
      : <video key={index} src={communityMediaUrl(item.id, index)} controls playsInline preload="none" className="max-h-60 w-full rounded-xl bg-[#011638]" />)}
    <div className="flex flex-wrap items-center border-t border-slate-100 pt-1">
      <button type="button" className={action} onClick={() => { setExpanded(!expanded || kind !== 'comment'); setKind('comment'); setError(''); }} aria-expanded={expanded && kind === 'comment'}><MessageCircle size={15} /> Comentarios</button>
      <button type="button" className={action} onClick={share}><Share2 size={15} /> Compartir</button>
      {item.locationStatus !== 'unknown' && <button type="button" className={action} onClick={() => onMap(item)}><MapPin size={15} /> Ver en mapa</button>}
      <button type="button" className={action} onClick={() => { setKind('flag'); setExpanded(true); setNotice(''); }}><Flag size={15} /> Denunciar</button>
    </div>
    {expanded && <div className="space-y-3 rounded-xl bg-slate-50 p-3">
      {details?.activity.length ? <ul className="space-y-3">
        {details.activity.map(entry => <li key={entry.id} className="border-b border-slate-200 pb-2 text-sm">
          <p className="text-xs font-semibold text-[#0077B6]">{entry.kind === 'update' ? 'Actualización del autor' : entry.author} · {dateLabel(entry.createdAt)}</p>
          <p className="whitespace-pre-wrap">{entry.body}</p>
        </li>)}
      </ul> : details && <p className="text-xs text-slate-600">Aún no hay comentarios ni actualizaciones.</p>}
      {!details && !error && <p role="status" className="text-xs text-slate-600">Cargando conversación…</p>}
      {details?.canUpdate && kind !== 'flag' && <button type="button" className={action} onClick={() => { setKind(kind === 'update' ? 'comment' : 'update'); setMessage(''); }}>
        {kind === 'update' ? 'Escribir comentario' : 'Añadir actualización'}
      </button>}
      {(kind === 'flag' || details) && <form onSubmit={submit} className="space-y-2">
        {kind === 'flag'
          ? <label className="block text-sm font-semibold">Motivo de la denuncia
              <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={flagReason} onChange={e => setFlagReason(e.target.value)}>
                {FLAG_REASONS.map(reason => <option key={reason}>{reason}</option>)}
              </select>
            </label>
          : <textarea aria-label={kind === 'update' ? 'Actualización' : 'Comentario'} required maxLength={500} value={message}
              onChange={e => setMessage(e.target.value)} placeholder={kind === 'update' ? 'Añade información sobre el incidente' : 'Escribe un comentario'}
              className="block min-h-20 w-full rounded-lg border border-slate-300 bg-white p-2 text-base" />}
        <button type="submit" disabled={busy || (kind !== 'flag' && !message.trim())} className="min-h-11 rounded-lg bg-[#0077B6] px-3 text-xs font-bold text-white disabled:opacity-50">
          {busy ? 'Enviando…' : kind === 'flag' ? 'Enviar denuncia' : kind === 'update' ? 'Publicar actualización' : 'Comentar'}
        </button>
      </form>}
    </div>}
    {notice && <p role="status" className="text-xs text-slate-700">{notice}</p>}
    {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
  </article>;
}

type NetworkFilter = typeof COMMUNITY_CATEGORIES[number] | 'delito';

const NETWORK_FILTERS: readonly NetworkFilter[] = ['robo', 'delito', 'incendio', 'asalto', 'acoso', 'arma', 'accidente'];
const OFFENCE_CATEGORIES: readonly IncidentReport['category'][] = ['asalto', 'acoso', 'arma', 'extorsion'];

function matchesNetworkFilters(category: IncidentReport['category'], selected: NetworkFilter[]) {
  return !selected.length || selected.some(filter => filter === 'delito'
    ? OFFENCE_CATEGORIES.includes(category)
    : matchesCategories(category, [filter]));
}

function NetworkExamplePost({ item }: { item: typeof NETWORK_EXAMPLES[number] }) {
  return <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <header className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 px-3.5 py-3 text-xs">
      <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-[#011638]"><MapPin size={14} className="shrink-0" />{item.district}</span>
      <span className="text-slate-600">{item.time}</span>
    </header>
    <img src={`/red-ejemplos/${item.category}.webp`} alt="" width="640" height="360" loading="lazy" decoding="async"
      className="aspect-video w-full bg-slate-100 object-cover" />
    <div className="space-y-1.5 px-3.5 pb-4 pt-3">
      <CategoryBadge category={item.category} />
      <h3 className="font-bold leading-snug text-[#011638]">{item.title}</h3>
      <p className="text-sm leading-relaxed text-slate-700">{item.description}</p>
    </div>
  </article>;
}

export function NetworkView({ focusId, onMap }: {
  focusId?: string;
  onMap: (item: IncidentReport) => void;
}) {
  const { publicIncidents, refreshIncidents } = useIncidents();
  const [categories, setCategories] = useState<NetworkFilter[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterId = useId();
  const [location, setLocation] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState('');
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = () => refreshIncidents().then(
      () => { if (active) setNetworkError(''); },
      () => { if (active) setNetworkError('No se pudo actualizar Red.'); }
    ).finally(() => { if (active) setLoading(false); });
    void refresh();
    const interval = window.setInterval(() => { if (!document.hidden) void refresh(); }, 45_000);
    return () => { active = false; window.clearInterval(interval); };
  }, [refreshIncidents]);

  function locate() {
    setLocationError('');
    if (location) return setLocation(null);
    if (!navigator.geolocation) return setLocationError('La ubicación no está disponible en este dispositivo.');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation({ lat: coords.latitude, lng: coords.longitude }); setLocating(false); },
      () => { setLocationError('No se pudo acceder a tu ubicación. Revisa el permiso del navegador.'); setLocating(false); },
      { timeout: 8000, maximumAge: 60_000 }
    );
  }

  const available = publicIncidents.filter(item => !item.isDemo);
  const posts = available.filter(item => matchesNetworkFilters(item.category, categories) &&
    (!location || (item.locationStatus !== 'unknown' && distanceKm(location, item.approxLocation) <= 5)))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const examples = location ? [] : NETWORK_EXAMPLES.filter(item => matchesNetworkFilters(item.category, categories));

  return <section aria-label="Red" className="h-full overflow-y-auto overscroll-contain bg-slate-50 px-3 pb-4 pt-3 text-[#011638]">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h1 className="text-xl font-extrabold text-[#03045E]">Red</h1>
      <button type="button" onClick={() => setFilterOpen(open => !open)} aria-expanded={filterOpen} aria-controls={filterId}
        className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-semibold text-[#03045E] aria-expanded:border-[#0077B6]">
        {categories.length ? `Filtros (${categories.length})` : 'Todos'} <ChevronDown size={16} className={filterOpen ? 'rotate-180' : ''} aria-hidden />
      </button>
    </div>
    <fieldset id={filterId} hidden={!filterOpen} className="mb-3 min-w-0 rounded-2xl border border-slate-200 bg-white px-3 pb-2">
      <legend className="px-1 text-xs font-bold text-[#03045E]">Categorías de Red</legend>
      <div className="grid grid-cols-2 gap-x-2">
        {NETWORK_FILTERS.map(filter => <label key={filter} className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" className="size-4 shrink-0 accent-[#0077B6]" checked={categories.includes(filter)}
            onChange={event => {
              const checked = event.currentTarget.checked;
              setCategories(previous => checked ? [...previous, filter] : previous.filter(value => value !== filter));
            }} />
          {filter === 'delito'
            ? <span className="inline-flex items-center gap-1 text-xs font-bold text-[#03045E]"><ShieldAlert size={16} aria-hidden />Delito</span>
            : <CategoryBadge category={filter} />}
        </label>)}
      </div>
      <p className="text-xs text-slate-600">Delito reúne asalto, acoso, arma y extorsión.</p>
      <button type="button" className={action} onClick={() => setCategories([])}>Mostrar todos</button>
    </fieldset>
    <div className="my-2 flex flex-wrap items-center justify-between">
      <button type="button" aria-pressed={Boolean(location)} disabled={locating} onClick={locate} className={action}><LocateFixed size={15} />
        {locating ? 'Buscando ubicación…' : location ? 'Cerca de mí · 5 km' : 'Cerca de mí'}
      </button>
      <button type="button" onClick={async () => {
        setLoading(true);
        try { await refreshIncidents(); setNetworkError(''); }
        catch { setNetworkError('No se pudo actualizar Red.'); }
        finally { setLoading(false); }
      }} disabled={loading} className={action}><RefreshCw size={15} /> Actualizar</button>
    </div>
    {locationError && <p className="mb-3 text-sm text-red-700" role="alert">{locationError}</p>}
    {networkError && <p className="mb-3 text-sm text-red-700" role="alert">{networkError}</p>}
    {!loading && focusId && !available.some(item => item.id === focusId) &&
      <p className="mb-3 text-sm text-slate-600">Esta publicación no está disponible.</p>}
    {loading && !posts.length && !examples.length && <p className="p-4 text-sm text-slate-600" role="status">Cargando incidentes…</p>}
    <div className="space-y-3">
      {posts.map(item => <NetworkPost key={item.id} item={item} focused={item.id === focusId} onMap={onMap} />)}
    </div>
    {examples.length > 0 && <section aria-labelledby="network-examples-title" className="mt-4 space-y-3">
      <h2 id="network-examples-title" className="text-sm font-bold text-[#03045E]">Publicaciones recientes</h2>
      <p className="text-xs text-slate-600">Contenido simulado para demostración.</p>
      {examples.map(item => <NetworkExamplePost key={item.id} item={item} />)}
    </section>}
  </section>;
}
