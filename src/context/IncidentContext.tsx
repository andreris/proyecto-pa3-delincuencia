import type { CommunityCategory } from '../../server/src/community';
import { matchesCategories } from '../components/Network/Categories';
import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { IncidentReport, TrustedContact, ReportStatus, ModerationLog } from '../types';
import { DEMO_INCIDENTS, DEMO_TRUSTED_CONTACTS, EXTRA_DEMO_INCIDENTS } from '../data/demoData';
import { checkBackendHealth, fetchBackendIncidents, isBackendConfigured } from '../services/apiClient';

interface FilterState {
  category: string;
  categories?: CommunityCategory[];
  district: string;
  riskLevel: string;
  timeRange: string;
  status: string;
  search: string;
}

interface IncidentContextType {
  incidents: IncidentReport[];
  publicIncidents: IncidentReport[];
  filteredIncidents: IncidentReport[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  selectedIncident: IncidentReport | null;
  setSelectedIncident: (report: IncidentReport | null) => void;
  mapCenter: [number, number];
  setMapCenter: (coords: [number, number]) => void;
  mapZoom: number;
  setMapZoom: (zoom: number) => void;
  refreshIncidents: () => Promise<void>;
  upsertIncident: (report: IncidentReport) => void;
  verifyIncident: (id: string, moderatorName: string) => void;
  discardIncident: (id: string, moderatorName: string, reason?: string) => void;
  flagSpamOrFalseReport: (id: string) => void;
  helpfulVote: (id: string) => void;
  trustedContacts: TrustedContact[];
  addTrustedContact: (contact: Omit<TrustedContact, 'id' | 'isConfirmed' | 'createdAt'>) => { success: boolean; error?: string };
  updateTrustedContact: (id: string, contact: Partial<TrustedContact>) => void;
  deleteTrustedContact: (id: string) => void;
  moderationLogs: ModerationLog[];
  sosTriggered: boolean;
  lastSosData: { lat: number; lng: number; timestamp: string } | null;
  activateSos: (lat: number, lng: number) => void;
  clearSos: () => void;
  resetDemoData: () => void;
  backendAvailable: boolean;
  xConfigured: boolean;
  isDemoMode: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  categories: [],
  district: 'all',
  riskLevel: 'all',
  timeRange: 'all',
  status: 'all',
  search: ''
};

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<IncidentReport[]>(() => {
    try {
      const saved = localStorage.getItem('vigila_pe_incidents');
      if (!saved) return DEMO_INCIDENTS;
      const previous: IncidentReport[] = JSON.parse(saved).filter((item: IncidentReport) => !item.communityAuthor);
      const known = new Set(previous.map(item => item.id));
      return [...previous, ...EXTRA_DEMO_INCIDENTS.filter(item => !known.has(item.id))];
    } catch {
      return DEMO_INCIDENTS;
    }
  });

  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>(() => {
    try {
      const saved = localStorage.getItem('vigila_pe_contacts');
      return saved ? JSON.parse(saved) : DEMO_TRUSTED_CONTACTS;
    } catch {
      return DEMO_TRUSTED_CONTACTS;
    }
  });

  const [moderationLogs, setModerationLogs] = useState<ModerationLog[]>(() => {
    try {
      const saved = localStorage.getItem('vigila_pe_mod_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [backendAvailable, setBackendAvailable] = useState<boolean>(false);
  const [xConfigured, setXConfigured] = useState<boolean>(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null);
  
  // Lima default center: -12.06, -77.037
  const [mapCenter, setMapCenter] = useState<[number, number]>([-12.055, -77.035]);
  const [mapZoom, setMapZoom] = useState<number>(12);

  const [sosTriggered, setSosTriggered] = useState<boolean>(false);
  const [lastSosData, setLastSosData] = useState<{ lat: number; lng: number; timestamp: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('vigila_pe_incidents', JSON.stringify(incidents.filter(item => !item.communityAuthor)));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('vigila_pe_contacts', JSON.stringify(trustedContacts));
  }, [trustedContacts]);

  useEffect(() => {
    localStorage.setItem('vigila_pe_mod_logs', JSON.stringify(moderationLogs));
  }, [moderationLogs]);

  const backendIds = useRef(new Set<string>());
  const refreshVersion = useRef(0);
  const refreshIncidents = useCallback(async () => {
    const version = ++refreshVersion.current;
    const fresh = await fetchBackendIncidents(null, false);
    if (version !== refreshVersion.current) return;
    const previousIds = backendIds.current;
    const currentIds = new Set(fresh.map(item => item.id));
    backendIds.current = currentIds;
    setIncidents(prev => [...fresh, ...prev.filter(item =>
      !item.communityAuthor && !previousIds.has(item.id) && !currentIds.has(item.id)
    )]);
  }, []);

  useEffect(() => {
    if (!isBackendConfigured()) return;
    let cancelled = false;
    const refresh = async () => {
      const health = await checkBackendHealth();
      if (cancelled) return;
      setBackendAvailable(Boolean(health?.ok));
      setXConfigured(Boolean(health?.xConfigured));
      if (health?.ok) await refreshIncidents().catch(() => {});
    };
    void refresh();
    window.addEventListener('online', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('online', refresh);
    };
  }, [refreshIncidents]);

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const upsertIncident = (report: IncidentReport) => {
    if (report.communityAuthor) refreshVersion.current++;
    setIncidents(prev => {
      const exists = prev.some(i => i.id === report.id);
      if (exists) {
        return prev.map(i => (i.id === report.id ? report : i));
      }
      return [report, ...prev];
    });
  };

  const verifyIncident = (id: string, moderatorName: string) => {
    setIncidents(prev =>
      prev.map(item => (item.id === id ? { ...item, status: 'Verificado' as ReportStatus } : item))
    );

    const target = incidents.find(i => i.id === id);
    if (target) {
      setModerationLogs(prev => [
        {
          id: 'log-' + Date.now(),
          reportId: id,
          reportTitle: target.title,
          action: 'verificado',
          moderatorName,
          timestamp: new Date().toISOString()
        },
        ...prev
      ]);
    }
  };

  const discardIncident = (id: string, moderatorName: string, reason?: string) => {
    setIncidents(prev =>
      prev.map(item => (item.id === id ? { ...item, status: 'Descartado' as ReportStatus } : item))
    );

    const target = incidents.find(i => i.id === id);
    if (target) {
      setModerationLogs(prev => [
        {
          id: 'log-' + Date.now(),
          reportId: id,
          reportTitle: target.title,
          action: 'descartado',
          moderatorName,
          timestamp: new Date().toISOString(),
          reason
        },
        ...prev
      ]);
    }
  };

  const flagSpamOrFalseReport = (id: string) => {
    setIncidents(prev =>
      prev.map(item =>
        item.id === id ? { ...item, falseReportFlags: item.falseReportFlags + 1 } : item
      )
    );
  };

  const helpfulVote = (id: string) => {
    setIncidents(prev =>
      prev.map(item =>
        item.id === id ? { ...item, helpfulCount: item.helpfulCount + 1 } : item
      )
    );
  };

  const addTrustedContact = (
    contact: Omit<TrustedContact, 'id' | 'isConfirmed' | 'createdAt'>
  ): { success: boolean; error?: string } => {
    if (trustedContacts.length >= 3) {
      return { success: false, error: 'Has alcanzado el límite máximo de 3 contactos de confianza.' };
    }
    const newContact: TrustedContact = {
      ...contact,
      id: 'contact-' + Date.now().toString(36),
      isConfirmed: true,
      createdAt: new Date().toISOString()
    };
    setTrustedContacts(prev => [...prev, newContact]);
    return { success: true };
  };

  const updateTrustedContact = (id: string, contactUpdates: Partial<TrustedContact>) => {
    setTrustedContacts(prev =>
      prev.map(c => (c.id === id ? { ...c, ...contactUpdates } : c))
    );
  };

  const deleteTrustedContact = (id: string) => {
    setTrustedContacts(prev => prev.filter(c => c.id !== id));
  };

  const activateSos = (lat: number, lng: number) => {
    const timestamp = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSosTriggered(true);
    setLastSosData({ lat, lng, timestamp });
  };

  const clearSos = () => {
    setSosTriggered(false);
  };

  const resetDemoData = () => {
    setIncidents(DEMO_INCIDENTS);
    setTrustedContacts(DEMO_TRUSTED_CONTACTS);
    setModerationLogs([]);
    setFilters(DEFAULT_FILTERS);
    localStorage.removeItem('vigila_pe_incidents');
    localStorage.removeItem('vigila_pe_contacts');
    localStorage.removeItem('vigila_pe_mod_logs');
  };

  // Publicly visible incidents (strictly excludes discarded items and unverified X/RPP-sourced reports)
  const publicIncidents = incidents.filter(
    item =>
      item.status !== 'Descartado' &&
      (!item.source || item.source === 'citizen' || item.status === 'Verificado')
  );

  // Filter computation (strictly excludes discarded items and unverified X-sourced reports from public map/feed)
  const filteredIncidents = publicIncidents.filter(item => {
    if (!matchesCategories(item.category, filters.categories ?? [])) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.district !== 'all' && !item.district.toLowerCase().includes(filters.district.toLowerCase()) && filters.district !== 'Todos los distritos') {
      return false;
    }
    if (filters.riskLevel !== 'all' && item.riskLevel !== filters.riskLevel) return false;
    if (filters.status !== 'all') {
      if (filters.status === 'verificados' && item.status !== 'Verificado') return false;
      if (filters.status === 'pendientes' && item.status !== 'Pendiente de validación') return false;
    }
    if (filters.search) {
      const words = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b(?:avenida|avda)\b/g, 'av').split(/[^a-z0-9]+/).filter(Boolean);
      const available = words([item.title, item.description, item.district, item.approxLocation.address].join(' '));
      const match = words(filters.search).every(term => available.some(word => word.startsWith(term)));
      if (!match) return false;
    }
    return true;
  });

  const isDemoMode = !backendAvailable || !xConfigured;

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        publicIncidents,
        filteredIncidents,
        filters,
        setFilters,
        resetFilters,
        selectedIncident,
        setSelectedIncident,
        mapCenter,
        setMapCenter,
        mapZoom,
        setMapZoom,
        refreshIncidents,
        upsertIncident,
        verifyIncident,
        discardIncident,
        flagSpamOrFalseReport,
        helpfulVote,
        trustedContacts,
        addTrustedContact,
        updateTrustedContact,
        deleteTrustedContact,
        moderationLogs,
        sosTriggered,
        lastSosData,
        activateSos,
        clearSos,
        resetDemoData,
        backendAvailable,
        xConfigured,
        isDemoMode
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return context;
};
