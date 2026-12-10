import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PreventiveRoute } from '../../types';
import { DEMO_PREVENTIVE_ROUTES, DISTRICT_APPROX_COORDS } from '../../data/demoData';
import { LeafletMap, RiskLegend } from '../Map/LeafletMap';
import { useIncidents } from '../../context/IncidentContext';
import {
  Route,
  Navigation,
  LocateFixed,
  ArrowUpDown,
  X,
  MapPin,
  Filter,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ArrowRight,
  Sun,
  Shield,
  Info,
  ChevronRight,
  Compass
} from 'lucide-react';

type Point = {lat: number; lng: number};
type Candidate = {path: [number, number][]; minutes: number; km: number; reports: number};
type DrivingRoute = {geometry: {coordinates: [number, number][]}; duration: number; distance: number};

// Distancia al segmento en metros, con proyección local a la latitud del reporte.
function nearPath(point: Point, path: [number, number][]) {
  const scale = 111320 * Math.cos(point.lat * Math.PI / 180);
  return path.some(([lat, lng], i) => {
    if (!i) return false;
    const [prevLat, prevLng] = path[i - 1];
    const x = (prevLng - point.lng) * scale, y = (prevLat - point.lat) * 111320;
    const dx = (lng - prevLng) * scale, dy = (lat - prevLat) * 111320;
    const t = Math.max(0, Math.min(1, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x + t * dx, y + t * dy) <= 300;
  });
}

export const PreventiveRoutesView: React.FC<{mobile?: boolean; premium?: boolean; onOpenPremium?: () => void}> = ({mobile = false, premium = false, onOpenPremium}) => {
  const { publicIncidents } = useIncidents();
  const [selectedRoute, setSelectedRoute] = useState<PreventiveRoute | null>(DEMO_PREVENTIVE_ROUTES[0]);
  const [points, setPoints] = useState<Partial<Record<'Inicio' | 'Llegada', Point>>>({});
  const [picking, setPicking] = useState<'Inicio' | 'Llegada' | null>(null);
  const [options, setOptions] = useState<Candidate[]>([]);
  const [chosen, setChosen] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const promoDialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const mapPanel = useRef<HTMLDivElement>(null);
  const selected = options[chosen];
  const [transport, setTransport] = useState<'auto' | 'pedestrian' | 'motorcycle'>('auto');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [addresses, setAddresses] = useState({Inicio: '', Llegada: ''});
  const [gpsPoint, setGpsPoint] = useState<Point | null>(null);
  const [street, setStreet] = useState('');
  useEffect(() => {
    if (!mobile || !gpsPoint) return;
    const controller = new AbortController();
    const query = new URLSearchParams({
      location: [gpsPoint.lng, gpsPoint.lat].join(','), f: 'json', langCode: 'es'
    });
    setStreet('');
    fetch('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?' + query, {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!controller.signal.aborted) setStreet(data?.address?.Address || data?.address?.Match_addr || '');
      }).catch(() => {});
    return () => controller.abort();
  }, [gpsPoint, mobile]);
  function useGpsOrigin(point: Point) {
    setGpsPoint(point);
    setPoint('Inicio', point, 'Desde mi ubicación actual');
  }
  const manualOrigin = useRef(false);
  useEffect(() => {
    if (!mobile || !navigator.geolocation) return;
    let active = true;
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (!active || manualOrigin.current) return;
      setGpsPoint({lat: coords.latitude, lng: coords.longitude});
      setPoints(previous => ({...previous, Inicio: {lat: coords.latitude, lng: coords.longitude}}));
      setAddresses(previous => ({...previous, Inicio: 'Desde mi ubicación actual'}));
    }, () => {
      if (active && !manualOrigin.current) setMessage('Escribe tu punto de partida o activa la ubicación.');
    }, {timeout: 10000});
    return () => { active = false; };
  }, [mobile]);
  const [editing, setEditing] = useState<'Inicio' | 'Llegada' | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const routeFields = useRef<HTMLElement>(null);
  const routeActions = useRef<HTMLElement>(null);
  const [panelHeight, setPanelHeight] = useState(0);
  useLayoutEffect(() => {
    const fields = routeFields.current;
    const actions = routeActions.current;
    if (!mobile || editing || !fields || !actions) return;
    const measure = () => setPanelHeight(Math.ceil(
      actions.getBoundingClientRect().bottom - fields.getBoundingClientRect().top
    ));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(fields);
    observer.observe(actions);
    return () => observer.disconnect();
  }, [mobile, editing]);
  function closeEditor() {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setEditing(null);
    sheet.current?.scrollTo(0, 0);
  }
  function invalidateRoute() {
    request.current++;
    setBusy(false);
    setOptions([]);
    setSelectedRoute(null);
    setPicking(null);
    setMessage('');
  }
  function swapEndpoints() {
    manualOrigin.current = true;
    invalidateRoute();
    setPoints(previous => ({Inicio: previous.Llegada, Llegada: previous.Inicio}));
    setAddresses(previous => ({Inicio: previous.Llegada, Llegada: previous.Inicio}));
  }
  function clearLocation(key: 'Inicio' | 'Llegada') {
    manualOrigin.current = true;
    invalidateRoute();
    setPoints(previous => ({...previous, [key]: undefined}));
    setAddresses(previous => ({...previous, [key]: ''}));
  }
  const places = [
    {name: 'Parque Kennedy, Miraflores', lat: -12.1215, lng: -77.0302},
    {name: 'Parque de la Exposición, Lima', lat: -12.0605, lng: -77.0366},
    {name: 'Parque de la Amistad, Santiago de Surco', lat: -12.1329, lng: -76.9805},
    ...DEMO_PREVENTIVE_ROUTES.flatMap(route => [route.origin, route.destination]),
    ...Object.entries(DISTRICT_APPROX_COORDS).map(([name, point]) => ({name: name + " (zona aproximada)", ...point}))];
  async function resolvePoint(key: 'Inicio' | 'Llegada'): Promise<Point | undefined> {
    if (points[key]) return points[key];
    const text = addresses[key].trim();
    const district = Object.entries(DISTRICT_APPROX_COORDS).find(([name]) =>
      name.localeCompare(text, 'es', {sensitivity: 'base'}) === 0);
    if (district) return district[1];
    const params = new URLSearchParams({
      SingleLine: text, sourceCountry: 'PER', searchExtent: '-77.3,-12.6,-76.5,-11.5',
      outSR: '4326', maxLocations: '1', f: 'json'
    });
    const response = await fetch('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?' + params, {signal: AbortSignal.timeout(12000)});
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.error) throw Error();
    const hit = data.candidates?.[0];
    if (hit?.score >= 85 && Number.isFinite(hit.location?.x) && Number.isFinite(hit.location?.y))
      return {lat: hit.location.y, lng: hit.location.x};
  }
  function addressField(key: 'Inicio' | 'Llegada') {
    return <label className="block min-w-0 flex-1 font-semibold"><span className={mobile ? 'sr-only' : ''}>{key}</span>
      <input className={mobile ? 'w-full text-[16px] rounded-xl bg-slate-100 px-3 py-3 font-medium text-slate-900 focus:outline-emerald-600' : 'mt-1 w-full text-[16px] rounded-lg border border-slate-300 p-2 font-normal'}
        value={addresses[key]} placeholder={mobile ? (key === 'Inicio' ? '¿Desde dónde sales?' : '¿A dónde vas?') : 'Dirección o lugar'} list={mobile ? undefined : 'places-' + key}
        onFocus={() => { if (mobile) { setEditing(key); setFiltersOpen(false); sheet.current?.scrollTo(0, 0); } }}
        onKeyDown={event => { if (mobile && (event.key === 'Escape' || event.key === 'Enter')) closeEditor(); }}
        onChange={event => {
          if (key === 'Inicio') manualOrigin.current = true;
          const value = event.target.value;
          setAddresses(previous => ({...previous, [key]: value}));
          const place = places.find(place => place.name === value);
          if (place) { setPoint(key, place, place.name); return; }
          request.current++;
          setPoints(previous => ({...previous, [key]: undefined}));
          setBusy(false); setOptions([]); setSelectedRoute(null); setPicking(null); setMessage('');
        }}/>
      <datalist id={'places-' + key}>{places.map(place => <option key={place.name} value={place.name}/>)}</datalist>
    </label>;
  }
  function setPoint(key: 'Inicio' | 'Llegada', point: Point, label = [point.lat, point.lng].join(', ')) {
    request.current++;
    setBusy(false);
    setOptions([]);
    setMessage('');
    setPicking(null);
    setAddresses(previous => ({...previous, [key]: label}));
    if (key === 'Inicio') manualOrigin.current = true;
    setSelectedRoute(null);
    setPoints(previous => ({...previous, [key]: point}));
  }
  async function calculate() {
    const id = ++request.current;
    setPicking(null);
    setBusy(true);
    setOptions([]);
    setMessage('');
    try {
      const [Inicio, Llegada] = await Promise.all([resolvePoint('Inicio'), resolvePoint('Llegada')]);
      if (request.current !== id) return;
      if (!Inicio || !Llegada) {
        setMessage('No se encontró ' + (!Inicio ? 'el inicio' : 'la llegada') + '. Añade el distrito o elige el punto en el mapa.');
        return;
      }
      setPoints({Inicio, Llegada});
      const coords = [Inicio, Llegada].map(p => `${p.lng},${p.lat}`).join(';');
      const profile = transport === 'pedestrian' ? 'foot' : 'car';
      let url = `https://routing.openstreetmap.de/routed-${profile}/route/v1/driving/${coords}?alternatives=true&geometries=geojson&overview=full&radiuses=500;500`;
      if (transport === 'motorcycle') {
        const query = new URLSearchParams({json: JSON.stringify({
          locations: [Inicio, Llegada].map(({lat, lng}) => ({lat, lon: lng})),
          costing: 'motorcycle', format: 'osrm', shape_format: 'geojson', alternates: 1
        })});
        url = 'https://valhalla1.openstreetmap.de/route?' + query;
      }
      const response = await fetch(url, {signal: AbortSignal.timeout(18000)});
      if (!response.ok) throw Error();
      const data = await response.json();
      if (data.code !== 'Ok' || !data.routes?.length) throw Error();
      const routes: Candidate[] = data.routes.filter((r: DrivingRoute) => r.distance > 0).map((r: DrivingRoute) => {
        const path = r.geometry.coordinates.map(([lng, lat]): [number, number] => [lat, lng]);
        return {path, minutes: r.duration / 60, km: r.distance / 1000,
          reports: publicIncidents.filter(i => i.status === 'Verificado' && !i.isDemo && nearPath(i.approxLocation, path)).length};
      });
      if (!routes.length) throw Error();
      routes.sort((a, b) => a.minutes - b.minutes);
      const quieter = routes.reduce((best, r) => r.reports < best.reports ? r : best);
      if (request.current !== id) return;
      setOptions(quieter === routes[0] ? [routes[0]] : [routes[0], quieter]);
      if (mobile) {
        setFiltersOpen(false);
        sheet.current?.scrollTo(0, 0);
      }
      setChosen(quieter === routes[0] ? 0 : 1);
      if (routes.length === 1) setMessage('El servicio encontró un solo trayecto.');
      else if (quieter === routes[0]) setMessage('La más rápida también tiene el menor número de reportes entre las alternativas.');
    } catch {
      if (request.current === id) setMessage('No se pudo calcular la ruta. Acerca los puntos a una vía transitable e inténtalo de nuevo.');
    } finally {
      if (request.current === id) setBusy(false);
    }
  }
  function choosePoint(key: 'Inicio' | 'Llegada') {
    if (key === 'Inicio') manualOrigin.current = true;
    request.current++;
    setBusy(false);
    setSelectedRoute(null);
    setPicking(key);
    setMessage(`Marca el punto de ${key.toLowerCase()} en el mapa.`);
    mapPanel.current?.scrollIntoView({block: 'nearest'});
  }

  function restartRoute() {
    sheet.current?.scrollTo(0, 0);
    setAddresses({Inicio: '', Llegada: ''});
    setPoints({});
    setOptions([]);
    setChosen(0);
    choosePoint('Inicio');
  }

  function locate() {
    const id = ++request.current;
    setBusy(false);
    setPicking(null);
    setMessage('Buscando tu ubicación…');
    if (!navigator.geolocation) {setMessage('Escribe tu punto de partida.'); return;}
    navigator.geolocation.getCurrentPosition(p => {
      if (id === request.current) useGpsOrigin({lat:p.coords.latitude, lng:p.coords.longitude});
    }, () => {if (id === request.current) setMessage('Ubicación no disponible. Escribe tu punto de partida.');}, {timeout:10000});
  }

  const getExposureBadge = (level: 'menor' | 'medio' | 'mayor') => {
    switch (level) {
      case 'menor':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-full shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Menor exposición
          </span>
        );
      case 'medio':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full shadow-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Exposición media
          </span>
        );
      case 'mayor':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-800 bg-red-100 border border-red-300 px-3 py-1 rounded-full shadow-xs">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Mayor exposición
          </span>
        );
    }
  };

  if (mobile) return (
    <div style={{gridTemplateRows: editing ? 'minmax(0,1fr) minmax(0,88%)' : `minmax(0,1fr) min(${panelHeight}px, 100%)`}} className="grid h-full min-h-0 overflow-hidden bg-white font-sans">
      <div ref={mapPanel} className="relative isolate min-h-0 bg-slate-100">
        {picking && <p className="pointer-events-none absolute top-3 left-16 right-14 z-[500] rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow">Toca el mapa para marcar {picking.toLowerCase()}.</p>}
        <LeafletMap showLocationLabel showBrandMark
          onLocateCoordinate={useGpsOrigin}
          incidents={publicIncidents}
          selectedIncident={null}
          pickedCoords={picking === "Llegada" ? points.Inicio : undefined}
          onPickCoordinate={picking ? point => setPoint(picking, point) : undefined}
          activeRoute={selected && points.Inicio && points.Llegada ? {
            origin: {...points.Inicio, name:'Inicio'}, destination: {...points.Llegada, name:'Llegada'},
            mainPath:selected.path, altPath:options.find(r => r !== selected)?.path ?? []
          } : selectedRoute}
          showLegend={false}
          showRiskZones={true}
          className="h-full w-full"
        />
      </div>
      <div ref={sheet} className="relative z-10 min-h-0 overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-lg">
        <section ref={routeFields} className="box-border space-y-3 px-4 pt-4 pb-2 text-sm">
          <div hidden={!!editing}><div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-100 pb-3 text-xs text-slate-700"><RiskLegend /></div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex-1 text-base font-bold tracking-tight text-slate-900">
              {transport === 'pedestrian' ? 'Tu ruta a pie' : transport === 'motorcycle' ? 'Tu ruta en moto' : 'Tu ruta en auto'}
            </h2>
            <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(open => !open)}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-2 text-xs font-semibold"><Filter size={14}/>Filtros</button>
            <button type="button" onClick={restartRoute} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Reiniciar ruta</button>
          </div>
          </div>
          <div className="space-y-1">
          {filtersOpen && <fieldset className="mb-2 rounded-xl border border-slate-200 p-2">
            <legend className="px-1 text-xs font-semibold">Medio de transporte</legend>
            <div className="grid grid-cols-3 gap-1">
              {([['auto', 'Auto'], ['pedestrian', 'Caminando'], ['motorcycle', 'Moto']] as const).map(([value, label]) => (
                <button type="button" key={value} aria-pressed={transport === value} onClick={() => {
                  if (value !== transport) {
                    request.current++;
                    setTransport(value);
                    setBusy(false);
                    setOptions([]);
                    setSelectedRoute(null);
                    setMessage('');
                  }
                  setFiltersOpen(false);
                }} className="rounded-lg px-2 py-2 font-semibold aria-pressed:bg-blue-50 aria-pressed:text-blue-700">{label}</button>
              ))}
            </div>
          </fieldset>}
          {(['Inicio', 'Llegada'] as const).map(key => (
            <div key={key} className="flex items-center gap-2">
              <span aria-hidden="true" className={`h-3 w-3 shrink-0 border-[3px] ${key === 'Inicio' ? 'rounded-full border-emerald-600' : 'rounded-sm border-blue-600'}`}/>

              <div className={`relative min-w-0 flex-1 ${addresses[key] === 'Desde mi ubicación actual' ? '[&_input]:bg-emerald-100 [&_input]:pr-11 [&_input]:text-emerald-950' : ''}`}>
                {addressField(key)}
                {addresses[key] === 'Desde mi ubicación actual' && <button type="button" aria-label={'Quitar ubicación actual de ' + key.toLowerCase()} onClick={() => clearLocation(key)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-emerald-800"><X size={18}/></button>}
              </div>
              {key === 'Llegada' && <button type="button" aria-label="Invertir origen y destino" onClick={swapEndpoints} className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><ArrowUpDown size={19}/></button>}
              {key === 'Inicio' && <button type="button" aria-label="Usar mi ubicación actual como origen"
                title="Usar mi ubicación actual" onClick={locate}
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100">
                <LocateFixed size={19} aria-hidden="true" />
              </button>}
            </div>
          ))}
          </div>

        </section>
        {editing && <div className="px-4 pb-4">
          <div className="mb-3 grid grid-cols-[0.75rem_minmax(0,1fr)_2.75rem] gap-2">
            <button type="button" onClick={closeEditor} className="col-start-2 min-h-11 rounded-xl border border-blue-200 bg-blue-100 text-sm font-semibold text-blue-900 hover:bg-blue-200 active:bg-blue-300">Cancelar</button>
          </div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lugares sugeridos</h3>
          {places.filter(place => place.name.toLocaleLowerCase('es').includes(addresses[editing].trim().toLocaleLowerCase('es'))).slice(0, 8).map(place =>
            <button key={place.name + place.lat} type="button" onClick={() => { setPoint(editing, place, place.name); closeEditor(); }} className="flex w-full items-center gap-3 border-b border-slate-100 py-3 text-left text-sm">
              <MapPin size={17} className="shrink-0 text-slate-500"/>{place.name}
            </button>)}
        </div>}
        <div hidden={!!editing}>
        <section ref={routeActions} className="space-y-3 px-4 pt-1.5 pb-3 text-sm">
          <button type="button" onClick={selected ? restartRoute : () => void calculate()} disabled={busy || !addresses.Inicio.trim() || !addresses.Llegada.trim()}
            className="w-full rounded-xl bg-blue-600 py-2 font-bold text-white disabled:opacity-50">
            {busy ? 'Calculando…' : selected ? 'Reiniciar ruta' : 'Calcular ruta'}
          </button>
          {!selected && message && !picking && <p role="status" className="text-xs text-slate-700">{message}</p>}
        </section>
        {selected && (
          <section aria-label="Detalles del trayecto" className="space-y-3 border-b border-slate-200 px-4 pb-3 pt-2 text-sm">
            {options.map((route, index) => (
              <button type="button" key={index} aria-pressed={chosen === index} onClick={() => setChosen(index)}
                className={`block w-full rounded-xl border p-3 text-left ${chosen === index ? 'border-blue-500 bg-blue-50' : ''}`}>
                <strong>{index === 0 ? 'Más rápida estimada' : 'Menos reportes cercanos'}</strong>
                <br />{Math.max(1, Math.round(route.minutes))} min · {route.km.toFixed(1)} km · {route.reports} reportes
              </button>
            ))}
            <p className="text-xs">Se cuentan reportes verificados a 300 m del trayecto. El tiempo es estimado sin tráfico en vivo.</p>
            {message && !picking && <p role="status" className="text-xs text-slate-700">{message}</p>}
            {!premium && <button type="button" onClick={() => promoDialog.current?.showModal()}
              className="min-h-11 text-xs font-semibold text-blue-700">Ver Vigila Premium</button>}
          </section>
        )}

        <section aria-labelledby="route-location-heading" className="border-b border-slate-200 px-4 py-3">
          <h3 id="route-location-heading" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"><LocateFixed size={14}/>Ubicación actual</h3>
          <button type="button" onClick={locate} className="flex w-full items-center gap-3 border-b border-slate-100 py-3 text-left text-sm font-semibold">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><LocateFixed size={20}/></span>
            {street || (gpsPoint ? 'Mi ubicación actual' : 'Usar mi ubicación actual')}
          </button>
          <button type="button" onClick={() => choosePoint('Inicio')} className="flex w-full items-center gap-3 py-3 text-left text-sm font-semibold">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><MapPin size={20}/></span>
            Seleccionar ubicación en mapa
          </button>
        </section>

        {/* Mandatory Safety Notice */}
        <div className="order-3 m-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Sobre las rutas preventivas</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              “Las rutas son solo referenciales y no garantizan seguridad”. Conduce y camina siempre atento a tu entorno.
            </p>
          </div>
        </div>

        <details className="mx-4 mb-4 rounded-2xl border border-slate-200"><summary className="cursor-pointer p-4 text-sm font-bold">Corredores metropolitanos</summary>
        <div className="order-4 px-4 pb-3">

          <div className="space-y-2">
            {DEMO_PREVENTIVE_ROUTES.map(route => {
              const isSelected = !selected && selectedRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  onClick={() => {request.current++; setBusy(false); setPicking(null); setMessage(''); setOptions([]); setSelectedRoute(route);}}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 truncate max-w-[220px]">
                      {route.name}
                    </span>
                    <span className="text-[10px] font-semibold text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded">
                      {route.distanceKm} km
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>~{route.durationMinutes} min</span>
                    <span>•</span>
                    <span className="text-emerald-700 font-medium">Recomendada activa</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Route Detailed Comparison Card */}
        {!selected && selectedRoute && <div className="order-5 p-4 border-t border-slate-100 flex-1 space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Evaluación del corredor:</span>
              {getExposureBadge(selectedRoute.exposureLevel)}
            </div>

            {/* Origin & Destination chips */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                  A
                </span>
                <span className="font-medium text-slate-700 truncate">{selectedRoute.origin.name}</span>
              </div>
              <div className="flex items-center gap-2 pl-3">
                <div className="w-0.5 h-3 bg-slate-300 ml-0.5"></div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                  B
                </span>
                <span className="font-medium text-slate-700 truncate">{selectedRoute.destination.name}</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-medium">Iluminación de vía</p>
                <p className="font-bold text-slate-800">{selectedRoute.lightingQuality}</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-medium">Patrullaje integrado</p>
                <p className="font-bold text-slate-800 truncate">{selectedRoute.patrolFrequency}</p>
              </div>
            </div>

            {/* Incident density summary */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <span className="text-slate-600">Incidentes cercanos al corredor:</span>
              <span className="font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                {selectedRoute.incidentCountNear} reportados recientemente
              </span>
            </div>
          </div>

          {/* Safety Recommendations list */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-blue-600" />
              Recomendaciones para tu trayecto:
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {selectedRoute.safetyNotes.map((note, index) => (
                <li key={index} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                  <ChevronRight className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>}
        </details>
        </div>
      </div>
      <dialog ref={promoDialog} aria-labelledby="route-premium-title"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="fixed inset-0 m-auto w-[min(85vw,330px)] overflow-visible rounded-3xl bg-transparent p-0 text-center shadow-2xl backdrop:bg-slate-950/60">
        <div className="overflow-hidden rounded-3xl bg-white">
          <div className="bg-[#0B1F3A] px-6 py-7 text-white">
            <img className="mx-auto mb-4 h-8" src="/vigila-logo-white.png" alt="Vigila.pe"/>
            <h2 id="route-premium-title" className="text-xl font-bold">Explora el mapa sin anuncios</h2>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-slate-600">Con Vigila Premium también puedes guardar tus zonas y filtros favoritos.</p>
            <button className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white" onClick={() => {promoDialog.current?.close(); onOpenPremium?.();}}>Ver Premium</button>
            <button className="text-sm font-semibold text-slate-600" onClick={() => promoDialog.current?.close()}>Volver a mi ruta</button>
          </div>
        </div>
      </dialog>
    </div>
  );
  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-y-auto lg:overflow-hidden bg-slate-50">
      {/* Sidebar Controls & Itinerary Analysis */}
      <div className="w-full lg:w-[420px] bg-white border-r border-slate-200 flex flex-col h-auto lg:h-full shrink-0 lg:overflow-y-auto">
        <div className="p-5 border-b border-slate-100 bg-[#0B1F3A] text-white">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Route className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white">Rutas Preventivas</h2>
              <p className="text-xs text-blue-200">Planificador de desplazamiento seguro</p>
            </div>
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Compara trayectos habituales frente a corredores con menor densidad de incidentes y mejor iluminación.
          </p>
        </div>

        <section className="p-4 space-y-3 border-b text-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold">Planifica tu viaje en auto</h3>
            <button type="button" onClick={restartRoute} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Reiniciar ruta</button>
          </div>
          {(['Inicio', 'Llegada'] as const).map(key => (
            <div key={key} className="flex items-center justify-between gap-2">
              {addressField(key)}
              <button type="button" aria-label={`Elegir ${key.toLowerCase()} en el mapa`} aria-pressed={picking === key}
                onClick={() => choosePoint(key)}
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 aria-pressed:bg-blue-700 aria-pressed:text-white">
                Elegir en mapa
              </button>
            </div>
          ))}

          <button onClick={locate} className="text-blue-700 font-semibold">Usar mi ubicación como inicio</button>
          <button onClick={selected ? restartRoute : () => void calculate()} disabled={busy || !addresses.Inicio.trim() || !addresses.Llegada.trim()} className="w-full rounded-xl bg-blue-600 text-white py-2 font-bold disabled:opacity-50">{busy ? 'Calculando…' : selected ? 'Reiniciar ruta' : 'Calcular ruta'}</button>
          {options.map((r, i) => <button key={i} aria-pressed={chosen === i} onClick={() => setChosen(i)} className={`block w-full text-left border rounded-xl p-3 ${chosen === i ? 'bg-blue-50 border-blue-500' : ''}`}>
            <strong>{i === 0 ? 'Más rápida estimada' : 'Menos reportes cercanos'}</strong><br/>{Math.max(1,Math.round(r.minutes))} min · {r.km.toFixed(1)} km · {r.reports} reportes
          </button>)}
          {selected && <p className="text-xs">Se cuentan reportes verificados a 300 m del trayecto. El tiempo es estimado sin tráfico en vivo.</p>}
          <p role="status" className="text-xs text-slate-700">{message}</p>
        </section>

        {/* Mandatory Safety Notice */}
        <div className="m-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Aviso legal y preventivo obligatorio</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              “Las rutas son solo referenciales y no garantizan seguridad”. Conduce y camina siempre atento a tu entorno.
            </p>
          </div>
        </div>

        {/* Route Selector Presets */}
        <div className="px-4 pb-3">
          <label className="block text-xs font-bold text-slate-800 mb-2">
            Seleccionar corredor metropolitano:
          </label>
          <div className="space-y-2">
            {DEMO_PREVENTIVE_ROUTES.map(route => {
              const isSelected = !selected && selectedRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  onClick={() => {request.current++; setBusy(false); setPicking(null); setMessage(''); setOptions([]); setSelectedRoute(route);}}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 truncate max-w-[220px]">
                      {route.name}
                    </span>
                    <span className="text-[10px] font-semibold text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded">
                      {route.distanceKm} km
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>~{route.durationMinutes} min</span>
                    <span>•</span>
                    <span className="text-emerald-700 font-medium">Recomendada activa</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Route Detailed Comparison Card */}
        {!selected && selectedRoute && <div className="p-4 border-t border-slate-100 flex-1 space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Evaluación del corredor:</span>
              {getExposureBadge(selectedRoute.exposureLevel)}
            </div>

            {/* Origin & Destination chips */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                  A
                </span>
                <span className="font-medium text-slate-700 truncate">{selectedRoute.origin.name}</span>
              </div>
              <div className="flex items-center gap-2 pl-3">
                <div className="w-0.5 h-3 bg-slate-300 ml-0.5"></div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                  B
                </span>
                <span className="font-medium text-slate-700 truncate">{selectedRoute.destination.name}</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-medium">Iluminación de vía</p>
                <p className="font-bold text-slate-800">{selectedRoute.lightingQuality}</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-medium">Patrullaje integrado</p>
                <p className="font-bold text-slate-800 truncate">{selectedRoute.patrolFrequency}</p>
              </div>
            </div>

            {/* Incident density summary */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <span className="text-slate-600">Incidentes cercanos al corredor:</span>
              <span className="font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                {selectedRoute.incidentCountNear} reportados recientemente
              </span>
            </div>
          </div>

          {/* Safety Recommendations list */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-blue-600" />
              Recomendaciones para tu trayecto:
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {selectedRoute.safetyNotes.map((note, index) => (
                <li key={index} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                  <ChevronRight className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>}
      </div>

      {/* Map Interactive Canvas */}
      <div ref={mapPanel} className="flex-1 relative min-h-[450px] lg:min-h-full">
        {/* Floating Route Legend on Map */}
        <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-sm p-3 rounded-2xl shadow-lg border border-slate-200 text-xs space-y-2 max-w-xs">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-blue-600" />
            Trazado en Leaflet:
          </p>
          <div className="flex items-center gap-2">
            <span className="w-6 h-1.5 rounded-full bg-blue-600"></span>
            <span className="font-semibold text-slate-700">Ruta seleccionada (línea azul)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-1.5 rounded-full border-t-2 border-dashed border-amber-600"></span>
            <span className="text-slate-500">Ruta alternativa (Línea punteada ámbar)</span>
          </div>
        </div>

        {picking && <p className="absolute bottom-14 left-3 z-[500] bg-white rounded-lg shadow p-2 text-sm">Toca el mapa para marcar {picking.toLowerCase()}.</p>}
        <LeafletMap
          incidents={publicIncidents}
          selectedIncident={null}
          pickedCoords={picking === "Llegada" ? points.Inicio : undefined}
          onPickCoordinate={picking ? point => setPoint(picking, point) : undefined}
          activeRoute={selected && points.Inicio && points.Llegada ? {
            origin: {...points.Inicio, name:'Inicio'}, destination: {...points.Llegada, name:'Llegada'},
            mainPath:selected.path, altPath:options.find(r => r !== selected)?.path ?? []
          } : selectedRoute}
          showRiskZones={true}
          className="h-full w-full"
        />
      </div>
    </div>
  );
};
