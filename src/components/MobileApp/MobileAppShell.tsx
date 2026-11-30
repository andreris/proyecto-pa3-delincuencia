import { ShareLocation } from '../Profile/ShareLocation';
import { ReportIncidentModal } from '../Report/ReportIncidentModal';
import { AuthModal } from '../Auth/AuthModal';
import { PreventiveRoutesView } from '../Routes/PreventiveRoutesView';
import React, { useState } from 'react';
import { useIncidents } from '../../context/IncidentContext';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap, RiskLegend } from '../Map/LeafletMap';
import { IncidentReport } from '../../types';
import { PERU_DISTRICTS } from '../../data/demoData';
import {
  MapPin,
  Route,
  Plus,
  PhoneCall,
  Shield,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Compass,
  Bell,
  Share2,
  AlertTriangle,
  LocateFixed,
  ChevronRight,
  User,
  Users,
  ShieldCheck,
  Footprints,
  Car,
  Store,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface MobileAppShellProps {
  onOpenSosModal: () => void;
  onToggleFullWebMode?: () => void;
  isFramedSimulator?: boolean;
}

type MobileTab = 'report' | 'map' | 'routes' | 'sos' | 'community' | 'profile';

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  onOpenSosModal,
  onToggleFullWebMode,
  isFramedSimulator = false
}) => {
  const {
    incidents,
    publicIncidents,
    filteredIncidents,
    filters,
    setFilters,
    selectedIncident,
    setSelectedIncident,
    mapCenter,
    setMapCenter,
    trustedContacts,
    verifyIncident,
    discardIncident
  } = useIncidents();

  const { currentUser, logout, switchUserPersona } = useAuth();

  const [activeTab, setActiveTab] = useState<MobileTab>('map');
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);

  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);

  type Plan = { premium: boolean; favoritos: (typeof filters)[] };
  const perfil = currentUser?.uid || 'invitado';
  const [planes, setPlanes] = useState<Record<string, Plan>>(() => {
    try { return JSON.parse(localStorage.getItem('vigila.planes.demo') || '{}') || {}; }
    catch { return {}; }
  });
  const plan = planes[perfil] || {premium: false, favoritos: []};
  function guardarPlan(cambio: Partial<Plan>) {
    const nuevo = {...planes, [perfil]: {...plan, ...cambio}};
    setPlanes(nuevo);
    try { localStorage.setItem('vigila.planes.demo', JSON.stringify(nuevo)); } catch {}
  }
  const nombreFiltro = (f: typeof filters) =>
    [f.district, f.search, f.riskLevel, f.category, f.timeRange, f.status].filter(v => v && v !== 'all').join(' · ') || 'Todos los reportes';

  const handleSelectIncidentFromSheet = (item: IncidentReport) => {
    setSelectedIncident(item);
    setMapCenter([item.approxLocation.lat, item.approxLocation.lng]);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0B1F3A] text-white select-none relative overflow-hidden font-sans">
      <header className="relative flex h-14 shrink-0 items-center justify-center border-b border-slate-800 bg-[#0B1F3A]">
        <img src="/vigila-logo-white.png" alt="Vigila.pe" className="h-10 w-auto object-contain" />
              <button type="button" onClick={() => currentUser ? setActiveTab('profile') : setAuthMode('login')} className="absolute right-2 rounded-lg px-2 py-2 text-[10px] sm:text-xs font-semibold text-white hover:bg-white/10">
          {currentUser ? 'Mi perfil' : 'Iniciar sesión'}
        </button>
      </header>

      {/* 4. MAIN TAB SCREEN CONTENT */}
      <div className="flex-1 relative overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
        <ReportIncidentModal isOpen={activeTab === 'report'} onClose={() => setActiveTab('map')} />
        {/* TAB 1: MAP VIEW */}
        {activeTab === 'map' && (
          <div className="h-full w-full flex flex-col relative">
            <LeafletMap
              incidents={filteredIncidents}
              selectedIncident={selectedIncident}
              onSelectIncident={setSelectedIncident}
              center={mapCenter}
              zoom={12}
              showLocationLabel
              showLegend={false}
              className="min-h-0 flex-1 w-full"
            />

            {/* Bottom Floating Drawer for Quick Incident Peek */}
            <div
              className="relative z-20 -mt-1 h-[calc(38%+0.25rem)] shrink-0 overflow-y-auto overscroll-contain touch-pan-y rounded-t-3xl border-t border-slate-200 bg-white shadow-2xl"
            >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 pt-3 text-xs text-slate-700"><RiskLegend /></div>
            {/* Search and filters */}
            <div className="flex items-center gap-2 px-3 pt-3 pb-2">
              <div className="flex-1 bg-white rounded-xl border border-slate-200 px-3 py-2 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar calle o distrito en Lima..."
                  value={filters.search}
                  onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="min-w-0 w-full text-[16px] bg-transparent focus:outline-none text-slate-800"
                />
              </div>

              <button
                onClick={() => setShowFiltersSheet(true)}
                className={`flex min-h-11 items-center gap-1.5 px-3 text-xs font-semibold rounded-xl border transition-all ${
                  filters.district !== 'all' || filters.riskLevel !== 'all' || filters.category !== 'all'
                    ? 'bg-blue-600 text-white border-blue-700'
                    : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
                title="Filtros"
              >
                <Filter className="w-4 h-4" /> Filtros
              </button>
            </div>

              <p className="px-4 pb-2 text-xs font-semibold text-slate-700">{filteredIncidents.length} incidentes en el mapa</p>

              {/* Scrollable incidents inside drawer */}
              <>
              {!plan.premium && (
                <aside aria-label="Promociones de muestra" className="pb-2">
                  <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wide text-blue-700">Promos para ti · Publicidad de muestra</p>
                  <ul className="flex snap-x gap-2 overflow-x-auto px-3 pb-1">
                    {[
                      {producto: 'Café + sándwich', precio: 'S/ 12', icono: '🥪', fondo: 'bg-amber-50'},
                      {producto: 'Jugo de naranja', precio: 'S/ 6', icono: '🍊', fondo: 'bg-orange-50'},
                      {producto: 'Combo de almuerzo', precio: 'S/ 18', icono: '🍱', fondo: 'bg-emerald-50'}
                    ].map(promo => (
                      <li key={promo.producto} className="flex w-48 max-w-[85%] shrink-0 snap-center items-center gap-3 rounded-xl border border-slate-200 p-2">
                        <span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-lg text-3xl ${promo.fondo}`}>{promo.icono}</span>
                        <div><strong className="text-sm">{promo.precio}</strong><p className="text-xs text-slate-600">{promo.producto}</p></div>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
              <div className="p-3 space-y-2 ">
                {filteredIncidents.map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectIncidentFromSheet(item)}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-blue-50/40 border border-slate-200 cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">{item.time}</span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 leading-snug">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      📍 {item.approxLocation.address} ({item.district})
                    </p>
                  </div>
                ))}
              </div></>
            </div>
          </div>
        )}

        {/* TAB 2: PREVENTIVE ROUTES VIEW */}
        {activeTab === 'routes' && <PreventiveRoutesView mobile premium={plan.premium} onOpenPremium={() => setActiveTab('profile')} />}

        {/* TAB 3: SOS & TRUSTED CONTACTS */}
        {activeTab === 'sos' && (
          <div className="h-full flex flex-col bg-slate-50 overflow-y-auto p-4 space-y-4">
            <div className="bg-red-600 text-white p-5 rounded-3xl shadow-lg text-center space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                Centro de Emergencia Personal
              </span>
              <h2 className="text-xl font-extrabold">Botón SOS Comunitario</h2>
              <p className="text-xs text-red-100 max-w-xs mx-auto">
                Despacha un mensaje con tu geolocalización actual a tus {trustedContacts.length} contactos de auxilio.
              </p>
              <div className="pt-2">
                <button
                  onClick={onOpenSosModal}
                  className="w-full py-3 px-4 rounded-2xl bg-white text-red-700 font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  ACTIVAR ALERTA SOS
                </button>
              </div>
            </div>

            {/* Trusted Contacts in App */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-600" />
                Tus contactos de auxilio ({trustedContacts.length}/3):
              </span>
              {trustedContacts.map(c => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{c.name}</p>
                    <p className="text-[11px] text-slate-500">{c.relationship} • {c.phone}</p>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                    Activo
                  </span>
                </div>
              ))}
            </div>

            {/* Peruvian Hotlines */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
              <span className="font-bold text-xs text-slate-800">Líneas directas de emergencia:</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a href="tel:105" className="p-2.5 rounded-xl bg-blue-900 text-white font-bold text-center">
                  PNP: 105
                </a>
                <a href="tel:116" className="p-2.5 rounded-xl bg-red-700 text-white font-bold text-center">
                  Bomberos: 116
                </a>
                <a href="tel:106" className="p-2.5 rounded-xl bg-amber-700 text-white font-bold text-center">
                  SAMU: 106
                </a>
                <a href="tel:013185050" className="p-2.5 rounded-xl bg-emerald-800 text-white font-bold text-center">
                  Serenazgo Lima
                </a>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'community' && (
          <section className="h-full overflow-y-auto bg-slate-50 p-4 text-slate-900">
            <h2 className="mb-4 text-lg font-bold">Reportes de la comunidad</h2>
            {publicIncidents.length === 0 && <p>Todavía no hay reportes públicos.</p>}
            {publicIncidents.map(item => <article key={item.id} className="mb-3 rounded-xl bg-white p-4"><h3 className="font-bold">{item.title}</h3><p>{item.description}</p></article>)}
          </section>
        )}

        {activeTab === 'profile' && (
          <section aria-label="Mi perfil" className="h-full overflow-y-auto bg-slate-50 px-4 py-5 text-slate-900 space-y-5">
            <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b203d] to-[#124c78] p-5 text-white">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 -z-10 h-48 w-48 rounded-full border-[18px] border-cyan-300/10 ring-[20px] ring-white/5" />
              {currentUser ? <>
                <h1 className="text-xl font-bold">{currentUser.name}</h1>
                <p className="mt-1 text-sm text-blue-100">{currentUser.district}</p>
                <button onClick={logout} className="mt-3 text-sm underline">Cerrar sesión</button>
              </> : <>
                <h1 className="text-xl font-bold">Tu perfil en Vigila.pe</h1>
                <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                  <button onClick={() => setAuthMode('login')} className="rounded-xl bg-white px-4 py-3 text-blue-950">Iniciar sesión</button>
                  <button onClick={() => setAuthMode('register')} className="rounded-xl border border-white/50 px-4 py-3">Crear cuenta</button>
                </div>
              </>}
            </div>

            <section className="pb-3 text-center">
              <h2 className="mb-2 text-sm font-semibold">Visita nuestras redes oficiales:</h2>
              <div className="flex justify-center gap-3">
                <a href="https://x.com/river81853" target="_blank" rel="noopener noreferrer" aria-label="Abrir X" className="grid size-11 place-items-center rounded-full bg-black text-white">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.49h2.039L6.487 3.24H4.3l13.31 17.402Z"/></svg>
                </a>
                <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Abrir Facebook" className="grid size-11 place-items-center rounded-full bg-[#1877F2] text-white">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-current"><path d="M14 22v-9h3l.5-3.5H14V7.3c0-1 .3-1.8 1.8-1.8h1.9V2.4c-.8-.1-1.6-.2-2.5-.2-2.9 0-4.8 1.8-4.8 4.9v2.4H7.2V13h3.2v9z"/></svg>
                </a>
                <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Abrir Instagram" className="grid size-11 place-items-center rounded-full bg-[radial-gradient(circle_at_28%_100%,#ffdc80_0%,#fcaf45_18%,#f56040_38%,#e1306c_58%,#833ab4_83%,#405de6_100%)] text-white">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.7" r="1.15" fill="currentColor" stroke="none"/></svg>
                </a>
              </div>
            </section>

            <section className="rounded-2xl border border-blue-200 bg-white p-4 space-y-3">
              <h2 className="font-bold">{plan.premium ? 'Vigila Premium activo' : 'Vigila Premium'}</h2>
              <details className="rounded-xl bg-sky-50 p-3 text-sm">
                <summary className="cursor-pointer font-semibold text-blue-900">Ver beneficios</summary>
                <ul className="mt-3 space-y-3 text-slate-700">
                  <li><strong className="block">Mapa sin publicidad</strong>Consulta los reportes sin promociones en la lista.</li>
                  <li><strong className="block">Vistas favoritas</strong>Guarda un distrito con sus filtros y vuelve a esa vista desde Perfil.</li>
                </ul>
              </details>
              {plan.premium && <>
                <button className="text-sm font-bold text-blue-700" onClick={() => {setActiveTab('map'); setShowFiltersSheet(true);}}>Elegir zona y filtros</button>
                {plan.favoritos.map((f,i) => <div key={i} className="flex items-center gap-2 border-t pt-2 text-sm">
                  <button className="min-w-0 flex-1 break-words text-left font-semibold" onClick={() => {setFilters({...f}); setActiveTab('map');}}>{nombreFiltro(f)}</button>
                  <button aria-label={'Quitar ' + nombreFiltro(f)} onClick={() => guardarPlan({favoritos:plan.favoritos.filter((_,j) => j !== i)})}>Quitar</button>
                </div>)}
              </>}
              <button className="block w-full rounded-xl bg-blue-700 px-3 py-3 text-sm font-bold text-white" onClick={() => guardarPlan({premium: !plan.premium})}>
                {plan.premium ? 'Volver al plan básico' : 'Activar Premium de prueba'}
              </button>
              <p className="text-xs text-slate-500">Prueba sin cobro en este dispositivo.</p>
            </section>
            {currentUser && <div>
              <h2 className="mb-2 text-sm font-bold">Tipo de usuario</h2>
              <div className="grid grid-cols-3 gap-2">
                {([{type:'peaton', label:'Peatón', icon:Footprints}, {type:'conductor', label:'Conductor', icon:Car}, {type:'comerciante', label:'Comerciante', icon:Store}] as const).map(({type,label,icon:Icon}) => (
                  <button key={type} aria-pressed={currentUser?.userType === type} onClick={() => switchUserPersona(type)} className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-3 text-xs font-semibold aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-700"><Icon size={19}/>{label}</button>
                ))}
              </div>
            </div>}

            <ShareLocation />
            <div>
              <h2 className="mb-2 text-sm font-bold">Mi zona y mis contactos</h2>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => {setFilters(prev => ({...prev, district: currentUser?.district || 'all', timeRange:'all', category:'all', riskLevel:'all', search:'', status:'all'})); setActiveTab('map');}} className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
                  <MapPin size={19} className="mb-2 text-blue-600"/><strong className="block text-2xl">{publicIncidents.filter(i => !currentUser?.district || i.district === currentUser.district).length}</strong><span className="text-xs text-slate-600">Reportes en {currentUser?.district || 'el mapa'}</span>
                </button>
                <button onClick={() => setActiveTab('sos')} className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
                  <Users size={19} className="mb-2 text-teal-600"/><strong className="block text-2xl">{trustedContacts.length}</strong><span className="text-xs text-slate-600">Contactos de confianza</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {[{tab:'routes', title:'Planificar un recorrido', detail:'Comparar las rutas disponibles', icon:Route},{tab:'community',title:'Reportes de la comunidad',detail:'Consultar los reportes públicos',icon:Layers}].map(({tab,title,detail,icon:Icon}) => (
                <button key={tab} onClick={() => setActiveTab(tab as MobileTab)} className="flex w-full items-center gap-3 px-4 py-3 text-left"><Icon size={19} className="text-blue-600"/><span className="flex-1"><strong className="block text-sm">{title}</strong><span className="text-xs text-slate-500">{detail}</span></span><ChevronRight size={16}/></button>
              ))}
            </div>

            

          </section>
        )}
      </div>

      {/* 5. NATIVE BOTTOM NAVIGATION BAR (TAB BAR) */}
      <div className="h-16 bg-white border-t border-slate-200 px-3 flex items-center justify-between text-slate-600 z-30 shrink-0 shadow-lg">
        {/* Tab 1: Map */}
        <button
          onClick={() => setActiveTab('map')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'map' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <MapPin className={`w-5 h-5 ${activeTab === 'map' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Mapa</span>
        </button>

        {/* Tab 2: Routes */}
        <button
          onClick={() => setActiveTab('routes')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'routes' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Route className={`w-5 h-5 ${activeTab === 'routes' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Rutas</span>
        </button>

        <button onClick={() => setActiveTab('report')} aria-pressed={activeTab === 'report'} aria-label="Crear reporte" className="aria-pressed:text-blue-600 aria-pressed:font-bold flex-1 flex flex-col items-center justify-center py-1 text-slate-400 hover:text-slate-600">
          <Plus className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Reportar</span>
        </button>

        {/* Tab 4: SOS */}
        <button
          onClick={() => setActiveTab('sos')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'sos' ? 'text-red-600 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <PhoneCall className={`w-5 h-5 ${activeTab === 'sos' ? 'scale-110 text-red-600' : ''}`} />
          <span className="text-[10px] mt-0.5">SOS</span>
        </button>

        {/* Tab 5: Community / Profile */}
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'profile' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className={`w-5 h-5 ${activeTab === 'profile' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5">Perfil</span>
        </button>
      </div>

      {authMode && <AuthModal isOpen initialMode={authMode} onClose={() => setAuthMode(null)} />}

      {/* 6. MOBILE FILTERS BOTTOM SHEET (when opened) */}
      {showFiltersSheet && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
          <div className="w-full max-h-full overflow-y-auto bg-white rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl text-slate-800 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">Filtros de Geoseguridad</h3>
              <button
                onClick={() => setShowFiltersSheet(false)}
                className="text-xs font-bold text-blue-600"
              >
                Listo
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Distrito:</label>
              <select
                value={filters.district}
                onChange={e => setFilters(prev => ({ ...prev, district: e.target.value }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
              >
                {PERU_DISTRICTS.map(d => (
                  <option key={d} value={d === 'Todos los distritos' ? 'all' : d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nivel de riesgo:</label>
              <div className="grid grid-cols-3 gap-2">
                {['all', 'alto', 'medio', 'informativo'].map(r => (
                  <button
                    key={r}
                    onClick={() => setFilters(prev => ({ ...prev, riskLevel: r }))}
                    className={`py-2 px-1 text-xs rounded-xl border font-bold capitalize ${
                      filters.riskLevel === r
                        ? 'bg-blue-50 border-blue-600 text-blue-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {r === 'all' ? 'Todos' : r}
                  </button>
                ))}
              </div>
            </div>

            {plan.premium && <button className="w-full rounded-xl border border-blue-200 p-3 text-sm font-semibold text-blue-700 disabled:text-slate-500"
              disabled={plan.favoritos.some(f => nombreFiltro(f) === nombreFiltro(filters))}
              onClick={() => guardarPlan({favoritos: [...plan.favoritos, {...filters}]})}>
              {plan.favoritos.some(f => nombreFiltro(f) === nombreFiltro(filters)) ? 'Guardado en Perfil' : 'Guardar esta vista en Perfil'}
            </button>}
            <button
              onClick={() => {
                setFilters({
                  category: 'all',
                  district: 'all',
                  riskLevel: 'all',
                  timeRange: 'all',
                  status: 'all',
                  search: ''
                });
                setShowFiltersSheet(false);
              }}
              className="w-full py-2.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
            >
              Restablecer todos los filtros
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
