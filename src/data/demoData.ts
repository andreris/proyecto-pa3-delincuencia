import {
  IncidentFilterKey,
  IncidentReport,
  LocationReferenceKey,
  PreventiveRoute,
  SocialPost,
  TrustedContact,
  WebNewsItem
} from '../types';

export const EXTRA_DEMO_INCIDENTS: IncidentReport[] = ([
  ['comas', 'Comas', -11.939, -77.052, 'robo', 'alto', 'Robo cerca de un paradero'],
  ['sjl', 'San Juan de Lurigancho', -12.001, -77.008, 'hurto_menor', 'medio', 'Hurto de mochila'],
  ['smp', 'San Martín de Porres', -12.021, -77.081, 'asalto', 'alto', 'Asalto en la vía pública'],
  ['ate', 'Ate', -12.027, -76.919, 'hurto_menor', 'medio', 'Hurto de celular'],
  ['vmt', 'Villa María del Triunfo', -12.163, -76.944, 'accidente', 'informativo', 'Desvío por choque leve'],
  ['callao', 'Callao', -12.055, -77.121, 'robo', 'alto', 'Robo de pertenencias'],
  ["alerta-01", "Villa El Salvador", -12.21406, -76.93753, "accidente", "informativo", "Choque leve en cruce", "13:12"],
  ["alerta-02", "Breña", -12.05665, -77.05213, "hurto_menor", "medio", "Hurto de mochila en paradero", "16:16"],
  ["alerta-03", "Rímac", -12.02831, -77.03352, "robo", "alto", "Robo de bicicleta", "19:44"],
  ["alerta-04", "Santa Anita", -12.04213, -76.97083, "accidente", "informativo", "Desvío temporal por colisión", "06:10"],
  ["alerta-05", "Pueblo Libre", -12.07553, -77.0642, "hurto_menor", "medio", "Hurto de billetera", "06:34"],
  ["alerta-06", "Ate", -12.02581, -76.91905, "robo", "alto", "Robo de pertenencias", "11:10"],
  ["alerta-07", "Puente Piedra", -11.86679, -77.07499, "accidente", "informativo", "Colisión entre dos autos", "15:13"],
  ["alerta-08", "Los Olivos", -11.99317, -77.06985, "hurto_menor", "medio", "Hurto de un bolso", "13:54"],
  ["alerta-09", "San Juan de Lurigancho", -11.98761, -77.00401, "robo", "alto", "Robo de celular", "16:51"],
  ["alerta-10", "San Borja", -12.09382, -77.00006, "accidente", "informativo", "Paso restringido por choque", "07:17"],
  ["alerta-11", "Barranco", -12.15018, -77.0221, "accidente", "informativo", "Choque leve en cruce", "22:05"],
  ["alerta-12", "Magdalena del Mar", -12.09123, -77.07243, "hurto_menor", "medio", "Hurto de mochila en paradero", "16:53"],
  ["alerta-13", "Lince", -12.08294, -77.03609, "robo", "alto", "Robo de bicicleta", "07:43"],
  ["alerta-14", "El Agustino", -12.04176, -77.00099, "accidente", "informativo", "Desvío temporal por colisión", "17:53"],
  ["alerta-15", "Surquillo", -12.11158, -77.01121, "hurto_menor", "medio", "Hurto de billetera", "15:40"],
  ["alerta-16", "Comas", -11.93669, -77.05516, "robo", "alto", "Robo de pertenencias", "13:25"],
  ["alerta-17", "Lima (Cercado)", -12.04459, -77.0427, "accidente", "informativo", "Colisión entre dos autos", "15:30"],
  ["alerta-18", "Chorrillos", -12.16982, -77.01739, "hurto_menor", "medio", "Hurto de un bolso", "17:39"],
  ["alerta-19", "Jesús María", -12.07507, -77.04772, "robo", "alto", "Robo de celular", "19:49"],
  ['incendio-barranco', 'Barranco', -12.1456, -77.0221, 'incendio', 'alto', 'Humo en un local comercial', '18:16'],
  ['incendio-pueblo-libre', 'Pueblo Libre', -12.0759, -77.0643, 'incendio', 'alto', 'Amago de incendio en un taller', '15:02'],
  ['acoso-lince', 'Lince', -12.0819, -77.0328, 'acoso', 'medio', 'Aviso de acoso en una zona comercial', '16:47'],
  ['arma-la-victoria', 'La Victoria', -12.0721, -77.0183, 'arma', 'alto', 'Reporte de amenaza armada', '16:04'],
  ["alerta-20", "Callao", -12.04325, -77.11789, "accidente", "informativo", "Paso restringido por choque", "09:48"]
] as const).map(([id, district, lat, lng, category, riskLevel, title, time = '16:00']) => ({
  id: 'demo-zona-' + id, district, category, riskLevel, title,
  approxLocation: {lat, lng, address: 'Punto aproximado de demostración'},
  description: 'Reporte ficticio para explorar el mapa de Vigila.pe.',
  date: '2026-11-29', time, createdAt: new Date(`2026-11-29T${time}:00-05:00`).toISOString(),
  status: 'Verificado', isDemo: true, helpfulCount: 0, falseReportFlags: 0, reportedByRole: 'Ciudadano'
}));

export const DEMO_INCIDENTS: IncidentReport[] = [
  ...EXTRA_DEMO_INCIDENTS,
  {
    id: 'VIG-2025-0101',
    category: 'asalto',
    riskLevel: 'alto',
    title: 'Asalto a mano armada en paradero',
    description: 'Dos sujetos en motocicleta lineal interceptaron a transeúntes esperando transporte público. Se dieron a la fuga hacia la auxiliar.',
    date: '2025-05-12',
    time: '21:30',
    district: 'Comas',
    approxLocation: {
      lat: -11.9352,
      lng: -77.0541,
      address: 'Av. Túpac Amaru cdra. 38 (cerca al paradero España)'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Reportado por 4 vecinos de la junta vecinal local.',
    falseReportFlags: 0,
    helpfulCount: 28,
    reportedByRole: 'Peatón',
    createdAt: '2025-05-12T21:35:00Z'
  },
  {
    id: 'VIG-2025-0102',
    category: 'extorsion',
    riskLevel: 'alto',
    title: 'Amenazas y cobro de cupos a bodegas',
    description: 'Dejaron nota extorsiva y sobre cerrado en tres pequeños comercios de la cuadra durante la madrugada. Se alertó a serenazgo de zona.',
    date: '2025-05-12',
    time: '06:15',
    district: 'San Juan de Lurigancho',
    approxLocation: {
      lat: -11.9865,
      lng: -77.0042,
      address: 'Av. Próceres de la Independencia alt. Estación Los Postes'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Cámaras comunitarias de seguridad registraron vehículo sospechoso.',
    falseReportFlags: 1,
    helpfulCount: 42,
    reportedByRole: 'Comerciante',
    createdAt: '2025-05-12T06:40:00Z'
  },
  {
    id: 'VIG-2025-0103',
    category: 'robo',
    riskLevel: 'medio',
    title: 'Robo de autopartes a vehículos estacionados',
    description: 'Sujetos forcejearon espejos laterales y computadoras de dos automóviles estacionados en calle con poca iluminación.',
    date: '2025-05-11',
    time: '23:10',
    district: 'Santiago de Surco',
    approxLocation: {
      lat: -12.1384,
      lng: -76.9892,
      address: 'Jr. Batalla de Ayacucho, Urb. Las Gardenias'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Vecinos solicitaron mayor patrullaje integrado de serenazgo.',
    falseReportFlags: 0,
    helpfulCount: 19,
    reportedByRole: 'Conductor',
    createdAt: '2025-05-11T23:25:00Z'
  },
  {
    id: 'VIG-2025-0104',
    category: 'hurto_menor',
    riskLevel: 'medio',
    title: 'Arrebato de celular al paso en semáforo',
    description: 'Delincuente en bicicleta arrebató teléfono móvil a pasajera a través de la ventana semiabierta de un taxi detenido en luz roja.',
    date: '2025-05-12',
    time: '18:45',
    district: 'Miraflores',
    approxLocation: {
      lat: -12.1215,
      lng: -77.0302,
      address: 'Cruce Av. José Larco con Calle Schell'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Intervino serenazgo de Miraflores a los pocos minutos.',
    falseReportFlags: 0,
    helpfulCount: 35,
    reportedByRole: 'Peatón',
    createdAt: '2025-05-12T18:50:00Z'
  },
  {
    id: 'VIG-2025-0105',
    category: 'accidente',
    riskLevel: 'alto',
    title: 'Choque múltiple con congestión severa',
    description: 'Colisión entre cúster y vehículo de carga ligera provocó derrame de combustible y bloqueo de dos carriles en sentido sur-norte.',
    date: '2025-05-12',
    time: '14:20',
    district: 'Callao',
    approxLocation: {
      lat: -12.0435,
      lng: -77.1189,
      address: 'Av. Elmer Faucett cruce con Av. Morales Duárez'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Unidades de bomberos y ambulancia atendieron en el lugar.',
    falseReportFlags: 0,
    helpfulCount: 51,
    reportedByRole: 'Conductor',
    createdAt: '2025-05-12T14:30:00Z'
  },
  {
    id: 'VIG-2025-0106',
    category: 'actividad_sospechosa',
    riskLevel: 'medio',
    title: 'Automóvil con placa adulterada rondando ferreterías',
    description: 'Vehículo sedan color oscuro sin placa delantera dando vueltas insistentes frente a distribuidores de materiales y farmacias.',
    date: '2025-05-12',
    time: '11:05',
    district: 'Lima',
    approxLocation: {
      lat: -12.0521,
      lng: -77.0289,
      address: 'Jr. Huanta cdra. 9, Barrios Altos'
    },
    status: 'Pendiente de validación',
    isDemo: true,
    evidenceNote: 'Comerciantes agrupados en comité vecinal emitieron alerta por radio.',
    falseReportFlags: 0,
    helpfulCount: 14,
    reportedByRole: 'Comerciante',
    createdAt: '2025-05-12T11:10:00Z'
  },
  {
    id: 'VIG-2025-0107',
    category: 'otro',
    riskLevel: 'informativo',
    title: 'Semáforos inoperativos y falta de iluminación pública',
    description: 'Corte de alumbrado público en 3 cuadras consecutivas y semáforos intermitentes tras trabajos técnicos. Tomar precauciones al cruzar.',
    date: '2025-05-11',
    time: '19:00',
    district: 'Los Olivos',
    approxLocation: {
      lat: -11.9922,
      lng: -77.0705,
      address: 'Av. Carlos Izaguirre cruce con Av. Las Palmeras'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Notificado a la municipalidad y empresa de energía.',
    falseReportFlags: 0,
    helpfulCount: 22,
    reportedByRole: 'Ciudadano',
    createdAt: '2025-05-11T19:15:00Z'
  },
  {
    id: 'VIG-2025-0108',
    category: 'asalto',
    riskLevel: 'alto',
    title: 'Intento de asalto a repartidor de delivery',
    description: 'Falso pedido en pasaje cerrado. Dos sujetos intentaron sustraer la moto del repartidor; la oportuna alarma comunitaria los ahuyentó.',
    date: '2025-05-10',
    time: '20:40',
    district: 'San Juan de Lurigancho',
    approxLocation: {
      lat: -11.9610,
      lng: -77.0115,
      address: 'Av. Wiesse cerca a Paradero 12 de Canto Grande'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Red de repartidores de la zona advertida.',
    falseReportFlags: 0,
    helpfulCount: 38,
    reportedByRole: 'Conductor',
    createdAt: '2025-05-10T20:45:00Z'
  },
  {
    id: 'VIG-2025-0109',
    category: 'actividad_sospechosa',
    riskLevel: 'informativo',
    title: 'Presuntos falsos encuestadores pidiendo datos de viviendas',
    description: 'Personas sin credenciales oficiales tocando timbres pidiendo inventario familiar y horarios en que las casas quedan vacías.',
    date: '2025-05-12',
    time: '10:30',
    district: 'Santiago de Surco',
    approxLocation: {
      lat: -12.1280,
      lng: -76.9995,
      address: 'Calle Doña Esther, Urb. Los Rosales'
    },
    status: 'Pendiente de validación',
    isDemo: true,
    evidenceNote: 'Junta vecinal verificó con la municipalidad que no hay censo.',
    falseReportFlags: 0,
    helpfulCount: 16,
    reportedByRole: 'Ciudadano',
    createdAt: '2025-05-12T10:45:00Z'
  },
  {
    id: 'VIG-2025-0110',
    category: 'robo',
    riskLevel: 'medio',
    title: 'Hurto de mercadería a distribuidor de gaseosas',
    description: 'Aprovecharon descarga para forzar compuerta trasera y sustraer 8 paquetes de bebidas mientras el conductor cobraba en tienda.',
    date: '2025-05-11',
    time: '15:15',
    district: 'Comas',
    approxLocation: {
      lat: -11.9480,
      lng: -77.0620,
      address: 'Av. Universitaria con Av. Micaela Bastidas'
    },
    status: 'Verificado',
    isDemo: true,
    evidenceNote: 'Comerciantes vecinos colaboraron con registro de video.',
    falseReportFlags: 0,
    helpfulCount: 12,
    reportedByRole: 'Conductor',
    createdAt: '2025-05-11T15:30:00Z'
  }
];

export const DEMO_PREVENTIVE_ROUTES: PreventiveRoute[] = [
  {
    id: 'route-1',
    name: 'Comas (Túpac Amaru) → Miraflores (Parque Kennedy)',
    origin: { name: 'Comas (Paradero España)', lat: -11.9352, lng: -77.0541 },
    destination: { name: 'Miraflores (Parque Kennedy)', lat: -12.1215, lng: -77.0302 },
    // Main path (corridor vía Evitamiento / Vía Expresa Paseo de la República - menor exposición)
    mainPath: [
      [-11.9352, -77.0541],
      [-11.9680, -77.0580],
      [-12.0120, -77.0450],
      [-12.0450, -77.0260],
      [-12.0720, -77.0300],
      [-12.0980, -77.0320],
      [-12.1215, -77.0302]
    ],
    // Alternative path (corredor por vías alternas no iluminadas con más reportes recientes)
    altPath: [
      [-11.9352, -77.0541],
      [-11.9550, -77.0420],
      [-12.0250, -77.0180],
      [-12.0580, -77.0190],
      [-12.0850, -77.0220],
      [-12.1215, -77.0302]
    ],
    exposureLevel: 'menor',
    altExposureLevel: 'mayor',
    distanceKm: 24.8,
    durationMinutes: 48,
    incidentCountNear: 2,
    lightingQuality: 'Buena',
    patrolFrequency: 'Frecuente (Serenazgo y PNP)',
    safetyNotes: [
      'Corredor con iluminación continua y cámaras de videovigilancia de Lima Metropolitana.',
      'Ruta alternativa registra 7 incidentes recientes en tramos con poca luz.',
      'Recomendación nocturna: Mantener ventanillas cerradas en paraderos intermedios.'
    ]
  },
  {
    id: 'route-2',
    name: 'Callao (Aeropuerto / Faucett) → Cercado de Lima (Plaza Mayor)',
    origin: { name: 'Callao (Av. Elmer Faucett)', lat: -12.0435, lng: -77.1189 },
    destination: { name: 'Lima Cercado (Plaza Mayor)', lat: -12.0463, lng: -77.0427 },
    mainPath: [
      [-12.0435, -77.1189],
      [-12.0480, -77.0980],
      [-12.0510, -77.0750],
      [-12.0490, -77.0560],
      [-12.0463, -77.0427]
    ],
    altPath: [
      [-12.0435, -77.1189],
      [-12.0350, -77.0920],
      [-12.0380, -77.0650],
      [-12.0463, -77.0427]
    ],
    exposureLevel: 'menor',
    altExposureLevel: 'medio',
    distanceKm: 11.2,
    durationMinutes: 28,
    incidentCountNear: 1,
    lightingQuality: 'Buena',
    patrolFrequency: 'Frecuente (Serenazgo y PNP)',
    safetyNotes: [
      'Vía arterial Av. Colonial / La Marina presenta mayor presencia de patrullaje integrado.',
      'Evitar desvíos laterales por zonas industriales desiertas a partir de las 20:00 hrs.'
    ]
  },
  {
    id: 'route-3',
    name: 'San Juan de Lurigancho (Wiesse) → San Isidro (Centro Financiero)',
    origin: { name: 'SJL (Av. Próceres)', lat: -11.9865, lng: -77.0042 },
    destination: { name: 'San Isidro (Canaval y Moreyra)', lat: -12.0965, lng: -77.0275 },
    mainPath: [
      [-11.9865, -77.0042],
      [-12.0150, -77.0120],
      [-12.0400, -77.0180],
      [-12.0650, -77.0240],
      [-12.0965, -77.0275]
    ],
    altPath: [
      [-11.9865, -77.0042],
      [-11.9950, -76.9850],
      [-12.0480, -77.0050],
      [-12.0965, -77.0275]
    ],
    exposureLevel: 'menor',
    altExposureLevel: 'mayor',
    distanceKm: 17.5,
    durationMinutes: 42,
    incidentCountNear: 3,
    lightingQuality: 'Regular',
    patrolFrequency: 'Moderada',
    safetyNotes: [
      'Corredor de Línea 1 y Av. Abancay / Vía Expresa cuenta con monitoreo de cámaras municipales.',
      'Se aconseja precaución en transbordo de pasajeros en paraderos con alta afluencia.'
    ]
  },
  {
    id: 'route-4',
    name: 'Santiago de Surco (Benavides) → Barranco (Parque Municipal)',
    origin: { name: 'Surco (Av. Benavides)', lat: -12.1384, lng: -76.9892 },
    destination: { name: 'Barranco (Parque Municipal)', lat: -12.1485, lng: -77.0210 },
    mainPath: [
      [-12.1384, -76.9892],
      [-12.1350, -77.0020],
      [-12.1420, -77.0150],
      [-12.1485, -77.0210]
    ],
    altPath: [
      [-12.1384, -76.9892],
      [-12.1520, -76.9950],
      [-12.1580, -77.0120],
      [-12.1485, -77.0210]
    ],
    exposureLevel: 'menor',
    altExposureLevel: 'medio',
    distanceKm: 5.6,
    durationMinutes: 16,
    incidentCountNear: 1,
    lightingQuality: 'Buena',
    patrolFrequency: 'Frecuente (Serenazgo y PNP)',
    safetyNotes: [
      'Eje vial preferencial con ciclovías señalizadas y botones de auxilio de serenazgo.',
      'Tránsito fluido en horas de la mañana y tarde.'
    ]
  }
];

export const DEMO_TRUSTED_CONTACTS: TrustedContact[] = [
  {
    id: 'contact-1',
    name: 'María Fernández (Madre)',
    phone: '+51 987 654 321',
    relationship: 'Familiar directo',
    isConfirmed: true,
    createdAt: '2025-04-10T10:00:00Z'
  },
  {
    id: 'contact-2',
    name: 'Carlos Mendoza (Hermano)',
    phone: '+51 912 345 678',
    relationship: 'Familiar directo',
    isConfirmed: true,
    createdAt: '2025-04-12T14:30:00Z'
  },
  {
    id: 'contact-3',
    name: 'Compañero de Trabajo / Chofer',
    phone: '+51 955 888 222',
    relationship: 'Contacto de ruta laboral',
    isConfirmed: false,
    createdAt: '2025-05-01T09:15:00Z'
  }
];

export const ALLOWED_SOCIAL_DISTRICTS = [
  'Lima',
  'Ate',
  'Barranco',
  'Breña',
  'Carabayllo',
  'Chorrillos',
  'Comas',
  'El Agustino',
  'Independencia',
  'Jesús María',
  'La Victoria',
  'Lince',
  'Los Olivos',
  'Magdalena del Mar',
  'Miraflores',
  'Pueblo Libre',
  'Puente Piedra',
  'Rímac',
  'San Borja',
  'San Isidro',
  'San Juan de Lurigancho',
  'San Juan de Miraflores',
  'San Martín de Porres',
  'San Miguel',
  'Santa Anita',
  'Santiago de Surco',
  'Surquillo',
  'Villa El Salvador',
  'Villa María del Triunfo'
] as const;

export const INCIDENT_FILTER_OPTIONS: Array<{
  key: IncidentFilterKey;
  label: string;
  terms: string[];
  matchRegex: RegExp;
}> = [
  {
    key: 'robo',
    label: 'Robo',
    terms: ['robo', 'robó', 'robaron', '"víctimas de robo"'],
    matchRegex: /\b(robo|robaron|roban|victimas de robo)\b/i
  },
  {
    key: 'asalto',
    label: 'Asalto',
    terms: ['asalto', 'asaltaron', 'asaltantes', '"asalto armado"'],
    matchRegex: /\b(asalto|asaltaron|asaltantes|asalto armado|mano armada)\b/i
  },
  {
    key: 'balacera',
    label: 'Balacera / disparos',
    terms: ['balacera', 'disparos', 'tiroteo'],
    matchRegex: /\b(balacera|disparos|disparo|tiroteo|balazo)\b/i
  },
  {
    key: 'extorsion',
    label: 'Extorsión / cobro de cupos',
    terms: ['extorsion', 'extorsión', 'extorsionadores', '"cobro de cupos"'],
    matchRegex: /\b(extorsion|extorsión|extorsionadores|extorsionan|cobro de cupos|cupos)\b/i
  },
  {
    key: 'secuestro',
    label: 'Secuestro',
    terms: ['secuestro', 'raptado', 'rapto'],
    matchRegex: /\b(secuestro|secuestraron|raptado|rapto)\b/i
  },
  {
    key: 'arrebato',
    label: 'Arrebato / robo de celular',
    terms: ['arrebato', 'cogoteo', '"robo de celular"'],
    matchRegex: /\b(arrebato|arrebataron|cogoteo|robo de celular|celular)\b/i
  },
  {
    key: 'robo_vehiculo',
    label: 'Robo a vehículo',
    terms: ['"robo de vehiculo"', '"robo vehicular"', 'autopartes'],
    matchRegex: /\b(robo de vehiculo|robo vehicular|robo de auto|autopartes)\b/i
  },
  {
    key: 'actividad_sospechosa',
    label: 'Actividad sospechosa',
    terms: ['sospechoso', 'merodeo', 'inseguridad'],
    matchRegex: /\b(sospechos|merode|inseguridad|alerta)\b/i
  }
];

export const LOCATION_REF_OPTIONS: Array<{
  key: LocationReferenceKey;
  label: string;
  terms: string[];
  matchRegex: RegExp;
}> = [
  { key: 'avenida', label: 'Avenida / Av', terms: ['avenida', 'av'], matchRegex: /\b(avenida|av\.?)\b/i },
  { key: 'calle', label: 'Calle', terms: ['calle'], matchRegex: /\bcalle\b/i },
  { key: 'jiron', label: 'Jirón / Jr', terms: ['jiron', 'jr'], matchRegex: /\b(jiron|jir[oó]n|jr\.?)\b/i },
  { key: 'cuadra', label: 'Cuadra', terms: ['cuadra'], matchRegex: /\b(cuadra|cdra\.?)\b/i },
  { key: 'cruce', label: 'Cruce / intersección', terms: ['cruce', 'interseccion'], matchRegex: /\b(cruce|intersecci[oó]n)\b/i },
  { key: 'esquina', label: 'Esquina', terms: ['esquina'], matchRegex: /\b(esquina|esq\.?)\b/i },
  { key: 'paradero', label: 'Paradero', terms: ['paradero'], matchRegex: /\bparadero\b/i },
  { key: 'mercado', label: 'Mercado', terms: ['mercado'], matchRegex: /\bmercado\b/i },
  { key: 'parque', label: 'Parque', terms: ['parque'], matchRegex: /\bparque\b/i },
  { key: 'estacion', label: 'Estación', terms: ['estacion'], matchRegex: /\bestaci[oó]n\b/i }
];

const DEMO_DEFAULT_DISTRICTS = [
  'Lima',
  'Comas',
  'Los Olivos',
  'San Juan de Lurigancho',
  'San Martín de Porres',
  'Santiago de Surco',
  'Villa El Salvador',
  'Miraflores',
  'Ate',
  'Chorrillos'
];

const DEMO_EXCLUSIONS_AND_FLAGS =
  '-banco -bancos -tramite -trámite -papeles -documentos -licencia -municipalidad lang:es -is:retweet';

export function buildLocalQueryPreview(options: {
  incidentTypes: IncidentFilterKey[];
  locationRefs: LocationReferenceKey[];
  additionalKeywords: string;
  districts: string[];
}): { queries: string[]; preview: string } {
  const realDistricts = options.districts.filter(d => d !== 'Sin distrito');
  const targetDistricts = realDistricts.length > 0 ? realDistricts : DEMO_DEFAULT_DISTRICTS;

  const incClause =
    options.incidentTypes.length === 0 ||
    options.incidentTypes.length >= INCIDENT_FILTER_OPTIONS.length
      ? '(robo OR asalto OR extorsion OR balacera OR secuestro OR arrebato OR inseguridad)'
      : `(${INCIDENT_FILTER_OPTIONS.filter(o => options.incidentTypes.includes(o.key))
          .flatMap(o => (options.incidentTypes.length > 3 ? [o.terms[0]] : o.terms.slice(0, 2)))
          .join(' OR ')})`;

  const locClause =
    options.locationRefs.length === 0
      ? ''
      : `(${LOCATION_REF_OPTIONS.filter(o => options.locationRefs.includes(o.key))
          .flatMap(o => (options.locationRefs.length > 4 ? [o.terms[0]] : o.terms))
          .join(' OR ')})`;

  const cleanAdd = options.additionalKeywords
    .replace(/["'()[\]{}<>;|]/g, ' ')
    .replace(/\b(OR|AND)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const addClause = cleanAdd ? (cleanAdd.includes(' ') ? `(${cleanAdd})` : cleanAdd) : '';

  const prefix = [incClause, locClause, addClause].filter(Boolean).join(' ');
  const formatted = targetDistricts.map(d => (/\s/.test(d) ? `"${d}"` : d));
  const queries: string[] = [];
  let group: string[] = [];
  const assemble = (g: string[]) => `${prefix} (${g.join(' OR ')}) ${DEMO_EXCLUSIONS_AND_FLAGS}`;

  for (const token of formatted) {
    const cand = [...group, token];
    if (assemble(cand).length <= 505 || group.length === 0) {
      group = cand;
    } else {
      queries.push(assemble(group));
      group = [token];
    }
  }
  if (group.length > 0) queries.push(assemble(group));

  return {
    queries,
    preview:
      queries.length <= 1
        ? queries[0] || ''
        : queries.map((q, i) => `[Grupo ${i + 1}/${queries.length}] ${q}`).join('\n')
  };
}

export const PERU_DISTRICTS = [
  'Todos los distritos',
  'Lima',
  'Lima (Cercado)',
  'Comas',
  'San Juan de Lurigancho',
  'Santiago de Surco',
  'Miraflores',
  'Callao',
  'Los Olivos',
  'San Isidro',
  'Ate',
  'San Martín de Porres',
  'Villa El Salvador',
  'San Borja',
  'La Victoria',
  'Independencia',
  'Chorrillos'
];

export const EMERGENCY_SERVICES = [
  {
    name: 'Policía Nacional del Perú (PNP)',
    phone: '105',
    description: 'Central de Emergencias Policiales a nivel nacional 24/7',
    color: 'bg-blue-900 text-white'
  },
  {
    name: 'Serenazgo de Lima Metropolitana',
    phone: '01 318 5050',
    description: 'Patrullaje municipal y auxilio ciudadano metropolitano',
    color: 'bg-emerald-800 text-white'
  },
  {
    name: 'Cuerpo General de Bomberos Voluntarios',
    phone: '116',
    description: 'Incendios, rescates vehiculares y emergencias médicas',
    color: 'bg-red-800 text-white'
  },
  {
    name: 'SAMU (Atención Médica de Urgencia)',
    phone: '106',
    description: 'Ambulancias y soporte vital del Ministerio de Salud',
    color: 'bg-amber-800 text-white'
  },
  {
    name: 'Línea 100 (Violencia Familiar / Género)',
    phone: '100',
    description: 'Orientación y auxilio ante violencia familiar y de género',
    color: 'bg-purple-800 text-white'
  }
];

export const DISTRICT_APPROX_COORDS: Record<string, { lat: number; lng: number }> = {
  Lima: { lat: -12.0464, lng: -77.0428 },
  'Lima (Cercado)': { lat: -12.0464, lng: -77.0428 },
  Comas: { lat: -11.9352, lng: -77.0541 },
  'San Juan de Lurigancho': { lat: -11.9865, lng: -77.0042 },
  'Santiago de Surco': { lat: -12.1384, lng: -76.9892 },
  Miraflores: { lat: -12.1215, lng: -77.0302 },
  Callao: { lat: -12.0435, lng: -77.1189 },
  'Los Olivos': { lat: -11.9922, lng: -77.0705 },
  'San Isidro': { lat: -12.0965, lng: -77.0275 },
  Ate: { lat: -12.0268, lng: -76.9187 },
  'San Martín de Porres': { lat: -12.0086, lng: -77.0688 },
  'Villa El Salvador': { lat: -12.2125, lng: -76.9394 },
  'San Borja': { lat: -12.0942, lng: -76.9996 },
  'La Victoria': { lat: -12.0672, lng: -77.0186 },
  Independencia: { lat: -11.9904, lng: -77.0542 },
  Chorrillos: { lat: -12.1695, lng: -77.0181 },
  Barranco: { lat: -12.1485, lng: -77.021 },
  'Jesús María': { lat: -12.0752, lng: -77.0471 },
  Lince: { lat: -12.0835, lng: -77.0345 },
  'Magdalena del Mar': { lat: -12.0912, lng: -77.0705 },
  'Pueblo Libre': { lat: -12.0768, lng: -77.0628 },
  'San Miguel': { lat: -12.0772, lng: -77.0902 },
  Surquillo: { lat: -12.1112, lng: -77.0124 },
  Breña: { lat: -12.0574, lng: -77.0518 },
  Rímac: { lat: -12.0282, lng: -77.0346 },
  'El Agustino': { lat: -12.0432, lng: -77.0012 },
  'Santa Anita': { lat: -12.0435, lng: -76.9712 },
  'San Juan de Miraflores': { lat: -12.1625, lng: -76.9685 },
  'Villa María del Triunfo': { lat: -12.1652, lng: -76.9428 },
  'Puente Piedra': { lat: -11.8665, lng: -77.0768 },
  Carabayllo: { lat: -11.8832, lng: -77.0315 }
};

export const DEMO_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'SOC-DEMO-01',
    platform: 'x',
    source: 'x',
    externalPostId: 'demo-x-189001',
    postUrl: 'https://x.com/i/web/status/189001',
    text: '[Datos de demostración] Vecinos reportan asalto al paso en Av. Carlos Izaguirre cerca del óvalo en Los Olivos, Lima. Recomiendan esperar transporte en zona iluminada.',
    publishedAt: '2026-11-19T15:20:00Z',
    importedAt: '2026-11-19T15:25:00Z',
    queryUsed: '(robo OR asalto OR extorsion OR inseguridad) ("Los Olivos" OR Miraflores OR "San Juan de Lurigancho") lang:es -is:retweet',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'asalto',
    suggestedRiskLevel: 'alto',
    suggestedDistrict: 'Los Olivos',
    detectedDistrict: 'Los Olivos',
    district: 'Los Olivos',
    latitude: -11.9912,
    longitude: -77.0715,
    locationLabel: 'Av. Carlos Izaguirre, Los Olivos, Lima',
    locationConfidence: 'high',
    locationStatus: 'exact_candidate',
    locationSource: 'text_geocoded',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'SOC-DEMO-02',
    platform: 'x',
    source: 'x',
    externalPostId: 'demo-x-189002',
    postUrl: 'https://x.com/i/web/status/189002',
    text: '[Datos de demostración] Congestión vehicular fuerte por accidente leve en cruce de Av. José Pardo con Av. Comandante Espinar en Miraflores, Lima.',
    publishedAt: '2026-11-18T14:10:00Z',
    importedAt: '2026-11-18T14:15:00Z',
    queryUsed: '(robo OR asalto OR extorsion OR inseguridad) ("Los Olivos" OR Miraflores OR "San Juan de Lurigancho") lang:es -is:retweet',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'accidente',
    suggestedRiskLevel: 'medio',
    suggestedDistrict: 'Miraflores',
    detectedDistrict: 'Miraflores',
    district: 'Miraflores',
    latitude: -12.1195,
    longitude: -77.0322,
    locationLabel: 'Av. José Pardo, Miraflores, Lima',
    locationConfidence: 'high',
    locationStatus: 'x_coordinates' === 'x_coordinates' ? 'exact_candidate' : 'district_only',
    locationSource: 'x_coordinates',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'SOC-DEMO-03',
    platform: 'x',
    source: 'x',
    externalPostId: 'demo-x-189003',
    postUrl: 'https://x.com/i/web/status/189003',
    text: '[Datos de demostración] Comerciantes alertan sobre mensajes de extorsión en zona comercial de San Juan de Lurigancho, Lima. Piden mayor patrullaje preventivo.',
    publishedAt: '2026-11-17T11:45:00Z',
    importedAt: '2026-11-17T11:50:00Z',
    queryUsed: '(robo OR asalto OR extorsion OR inseguridad) ("Los Olivos" OR Miraflores OR "San Juan de Lurigancho") lang:es -is:retweet',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'extorsion',
    suggestedRiskLevel: 'alto',
    suggestedDistrict: 'San Juan de Lurigancho',
    detectedDistrict: 'San Juan de Lurigancho',
    district: 'San Juan de Lurigancho',
    latitude: null,
    longitude: null,
    locationLabel: 'Área general de San Juan de Lurigancho, Lima Metropolitana',
    locationConfidence: 'low',
    locationStatus: 'district_only',
    locationSource: 'district_centroid',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'SOC-DEMO-04',
    platform: 'x',
    source: 'x',
    externalPostId: 'demo-x-189004',
    postUrl: 'https://x.com/i/web/status/189004',
    text: '[Datos de demostración] Publicación genérica sobre inseguridad sin precisar distrito ni evidencia de Lima Metropolitana, Perú.',
    publishedAt: '2026-11-16T09:30:00Z',
    importedAt: '2026-11-16T09:35:00Z',
    queryUsed: '(robo OR asalto OR extorsion OR inseguridad) lang:es -is:retweet',
    status: 'Descartado',
    state: 'discarded',
    suggestedCategory: 'actividad_sospechosa',
    suggestedRiskLevel: 'informativo',
    suggestedDistrict: 'Sin distrito',
    detectedDistrict: 'Sin distrito',
    district: 'Sin distrito',
    latitude: null,
    longitude: null,
    locationConfidence: 'low',
    locationStatus: 'unknown',
    locationSource: 'none',
    isLimaValidated: false,
    moderatorName: 'Filtro automático Lima Metropolitana',
    reviewReason: 'Sin ubicación suficiente: no identifica un distrito permitido de Lima Metropolitana, Perú.',
    reviewedAt: '2026-11-16T09:35:00Z',
    isDemo: true
  }
];

export const DEMO_WEB_NEWS: WebNewsItem[] = [
  {
    id: 'WEB-DEMO-01',
    source: 'rpp',
    sourceName: 'RPP Noticias',
    externalId: 'https://rpp.pe/lima/policiales/asalto-farmacia-los-olivos-demo-01',
    title: 'Delincuentes armados asaltan farmacia en la Av. Carlos Izaguirre, Los Olivos',
    excerpt:
      '[Datos de demostración RSS] Dos sujetos ingresaron a un local cercano al óvalo Izaguirre en Los Olivos, Lima. Personal de Serenazgo y PNP iniciaron el plan cerco en la zona.',
    publishedAt: '2026-11-19T14:40:00Z',
    originalUrl: 'https://rpp.pe/lima/policiales/asalto-farmacia-los-olivos-demo-01',
    importedAt: '2026-11-19T14:50:00Z',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'asalto',
    suggestedRiskLevel: 'alto',
    district: 'Los Olivos',
    detectedDistrict: 'Los Olivos',
    latitude: -11.9914,
    longitude: -77.0712,
    locationLabel: 'Av. Carlos Izaguirre, Los Olivos, Lima',
    locationConfidence: 'high',
    locationStatus: 'exact_candidate',
    locationSource: 'text_geocoded',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'WEB-DEMO-02',
    source: 'rpp',
    sourceName: 'RPP Noticias',
    externalId: 'https://rpp.pe/lima/seguridad/extorsion-comerciantes-sjl-demo-02',
    title: 'Comerciantes denuncian cobro de cupos en zona comercial de San Juan de Lurigancho',
    excerpt:
      '[Datos de demostración RSS] Propietarios de bodegas en San Juan de Lurigancho, Lima reportaron amenazas extorsivas y solicitaron mayor patrullaje policial preventivo.',
    publishedAt: '2026-11-18T17:15:00Z',
    originalUrl: 'https://rpp.pe/lima/seguridad/extorsion-comerciantes-sjl-demo-02',
    importedAt: '2026-11-18T17:25:00Z',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'extorsion',
    suggestedRiskLevel: 'alto',
    district: 'San Juan de Lurigancho',
    detectedDistrict: 'San Juan de Lurigancho',
    latitude: null,
    longitude: null,
    locationLabel: 'Área general de San Juan de Lurigancho, Lima Metropolitana',
    locationConfidence: 'low',
    locationStatus: 'district_only',
    locationSource: 'district_centroid',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'WEB-DEMO-03',
    source: 'rpp',
    sourceName: 'RPP Noticias',
    externalId: 'https://rpp.pe/lima/policiales/operativo-robos-lima-metropolitana-demo-03',
    title: 'Policía despliega operativo preventivo contra robo de celulares en Lima Metropolitana',
    excerpt:
      '[Datos de demostración RSS] Agentes policiales realizan controles preventivos en distintos puntos de Lima Metropolitana sin precisar una calle o distrito único.',
    publishedAt: '2026-11-17T10:30:00Z',
    originalUrl: 'https://rpp.pe/lima/policiales/operativo-robos-lima-metropolitana-demo-03',
    importedAt: '2026-11-17T10:35:00Z',
    status: 'Pendiente de validación',
    state: 'pending_validation',
    suggestedCategory: 'hurto_menor',
    suggestedRiskLevel: 'medio',
    detectedDistrict: 'Sin distrito',
    latitude: null,
    longitude: null,
    locationLabel: 'Lima Metropolitana (sin distrito o calle específica en extracto)',
    locationConfidence: 'low',
    locationStatus: 'unknown',
    locationSource: 'none',
    isLimaValidated: true,
    isDemo: true
  },
  {
    id: 'WEB-DEMO-04',
    source: 'rpp',
    sourceName: 'RPP Noticias',
    externalId: 'https://rpp.pe/peru/callao/robo-vehiculo-bellavista-demo-04',
    title: 'Reportan robo vehicular en inmediaciones de Bellavista, Callao',
    excerpt:
      '[Datos de demostración RSS] Hecho registrado en la Provincia Constitucional del Callao, fuera de la lista permitida de Lima Metropolitana.',
    publishedAt: '2026-11-16T08:15:00Z',
    originalUrl: 'https://rpp.pe/peru/callao/robo-vehiculo-bellavista-demo-04',
    importedAt: '2026-11-16T08:20:00Z',
    status: 'Descartado',
    state: 'discarded',
    suggestedCategory: 'robo',
    suggestedRiskLevel: 'medio',
    detectedDistrict: 'Sin distrito',
    latitude: null,
    longitude: null,
    locationConfidence: 'low',
    locationStatus: 'unknown',
    locationSource: 'none',
    isLimaValidated: false,
    moderatorName: 'Filtro automático Lima Metropolitana (RSS)',
    reviewReason: 'Ubicación fuera de Lima Metropolitana: Callao y sus distritos están excluidos de esta fuente.',
    reviewedAt: '2026-11-16T08:20:00Z',
    isDemo: true
  }
];

