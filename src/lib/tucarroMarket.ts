import carMarketProfilesRaw from '@/data/carMarketProfiles.json';
import motoMarketProfilesRaw from '@/data/motoMarketProfiles.json';
import type { BikeStyle, CarModItem, MotoGameSource, MotoModItem } from '@/types/mods';

export type MarketTier =
  | 'masivo'
  | 'medio'
  | 'premium'
  | 'nicho'
  | 'coleccion'
  | 'exotico'
  | 'camion';
export type LegalStatus = 'vigente' | 'por_vencer' | 'vencido' | 'exento';
export type SellerType = 'Concesionario' | 'Particular';
export type TransmissionType = 'Automática' | 'Mecánica' | 'Secuencial';
export type FuelType = 'Gasolina' | 'Diésel' | 'Híbrido' | 'Eléctrico';
export type DrivetrainType = '4x2' | '4x4' | 'AWD' | 'RWD' | 'FWD';

export interface CuratedCarProfile {
  tier: MarketTier;
  yearMin: number;
  yearMax: number;
  priceMinCop: number;
  priceMaxCop: number;
  kmMin: number;
  kmMax: number;
  trims: string[];
  transmissions: TransmissionType[];
  fuels: FuelType[];
  drivetrains: DrivetrainType[];
  doors: number;
}

export interface CuratedMotoProfile {
  tier: Exclude<MarketTier, 'camion'>;
  cc: number;
  bikeStyle: BikeStyle;
  yearMin: number;
  yearMax: number;
  priceMinCop: number;
  priceMaxCop: number;
  kmMin: number;
  kmMax: number;
  trims: string[];
  transmissions: TransmissionType[];
  fuels: FuelType[];
}

const CAR_MARKET_PROFILES = carMarketProfilesRaw as Record<string, CuratedCarProfile>;
const MOTO_MARKET_PROFILES = motoMarketProfilesRaw as Record<string, CuratedMotoProfile>;

export interface PaperStatusInfo {
  status: LegalStatus;
  label: string;
  expiryDate?: string; // DD/MM/AAAA
}

export interface MarketListing {
  id: string;
  vehicleType: 'car' | 'moto';
  carId: string;
  carZipName: string;
  carSource: CarModItem['source'];
  gameSource?: MotoGameSource;
  brand: string;
  displayName: string;
  customTag?: string;
  title: string;
  trim: string;
  year: number;
  mileageKm: number;
  isNewCar: boolean;
  priceCop: number;
  previousPriceCop?: number;
  priceTagNote: 'Negociable' | 'Precio fijo' | 'Recibo menor valor' | 'Financiable';
  tier: MarketTier;
  photos: string[];
  gamePreviewUrl?: string;
  department: string;
  city: string;
  neighborhood: string;
  locationLabel: string;
  plateDigit: number;
  plateLabel?: string;
  plateCity: string;
  transferStatus: string;
  soat: PaperStatusInfo;
  tecno: PaperStatusInfo;
  color: string;
  transmission: TransmissionType;
  fuel: FuelType;
  drivetrain: DrivetrainType;
  doors: number;
  cc?: number;
  bikeStyle?: BikeStyle;
  driveChainPercent?: number;
  driveChainCondition?: string;
  tirePercent: number;
  tireCondition: string;
  paintCondition: string;
  interiorCondition: string;
  ownersLabel: string;
  insurableLabel: string;
  inspectionNote: string;
  extras: string[];
  sellerType: SellerType;
  sellerName: string;
  sellerRating: string;
  isFeatured: boolean;
  daysOnMarket: number;
  publishedLabel: string;
  description: string;
}

export interface GarageVehicle {
  listingId: string;
  vehicleType?: 'car' | 'moto';
  gameSource?: MotoGameSource;
  carId: string;
  carZipName: string;
  displayName: string;
  customTag?: string;
  title: string;
  brand: string;
  year: number;
  mileageKm: number;
  cc?: number;
  paidCop: number;
  resaleEstimateCop: number;
  purchasedAt: string;
  photo: string;
  locationLabel: string;
  color: string;
  plateDigit: number;
  plateLabel?: string;
  soatLabel: string;
  tecnoLabel: string;
  tireCondition: string;
}

const MS_PER_DAY = 86_400_000;

const TIER_DYNAMICS: Record<
  MarketTier,
  { spawnWeight: number; domRange: [number, number]; maxActivePerCar: number }
> = {
  masivo: { spawnWeight: 8.8, domRange: [2, 14], maxActivePerCar: 2 },
  medio: { spawnWeight: 3.8, domRange: [7, 26], maxActivePerCar: 2 },
  premium: { spawnWeight: 2.1, domRange: [14, 46], maxActivePerCar: 2 },
  nicho: { spawnWeight: 1.25, domRange: [22, 68], maxActivePerCar: 1 },
  coleccion: { spawnWeight: 0.42, domRange: [28, 85], maxActivePerCar: 1 },
  camion: { spawnWeight: 0.55, domRange: [20, 65], maxActivePerCar: 1 },
  exotico: { spawnWeight: 0.08, domRange: [48, 115], maxActivePerCar: 1 },
};

interface CityZone {
  department: string;
  city: string;
  weight: number;
  neighborhoods: string[];
}

const COLOMBIA_LOCATIONS: CityZone[] = [
  {
    department: 'Bogotá D.C.',
    city: 'Bogotá D.C.',
    weight: 34,
    neighborhoods: [
      'Usaquén',
      'Chapinero',
      'Suba',
      'Cedritos',
      'Chicó Norte',
      'Kennedy',
      'Colina Campestre',
      'Fontibón',
      'Teusaquillo',
    ],
  },
  {
    department: 'Antioquia',
    city: 'Medellín',
    weight: 22,
    neighborhoods: ['El Poblado', 'Laureles', 'Belén', 'Estadio', 'Castropol', 'Robledo'],
  },
  {
    department: 'Antioquia',
    city: 'Envigado',
    weight: 8,
    neighborhoods: ['Zúñiga', 'La Magnolia', 'Loma del Escobero', 'Centro Envigado'],
  },
  {
    department: 'Antioquia',
    city: 'Rionegro',
    weight: 4,
    neighborhoods: ['Llanogrande', 'San Antonio de Pereira', 'El Porvenir'],
  },
  {
    department: 'Valle del Cauca',
    city: 'Cali',
    weight: 12,
    neighborhoods: ['Pance', 'Ciudad Jardín', 'Granada', 'El Ingenio', 'Oeste', 'Valle del Lili'],
  },
  {
    department: 'Cundinamarca',
    city: 'Chía',
    weight: 5,
    neighborhoods: ['Fontanar', 'Sindamanoy', 'Centro Chía', 'Cajicá'],
  },
  {
    department: 'Atlántico',
    city: 'Barranquilla',
    weight: 5,
    neighborhoods: ['Alto Prado', 'Riomar', 'Villa Country', 'Buenavista'],
  },
  {
    department: 'Santander',
    city: 'Bucaramanga',
    weight: 4,
    neighborhoods: ['Cabecera del Llano', 'Sotomayor', 'Floridablanca', 'Cañaveral'],
  },
  {
    department: 'Caldas',
    city: 'Manizales',
    weight: 3,
    neighborhoods: ['Palogrande', 'Milán', 'La Rambla', 'Chipre'],
  },
  {
    department: 'Risaralda',
    city: 'Pereira',
    weight: 3,
    neighborhoods: ['Álamos', 'Cerritos', 'Pinares', 'Circunvalar'],
  },
];

const DEALERSHIPS = [
  'Autoniza Usados Certificados',
  'Los Coches Vitrina Usados',
  'Casa Toro Usados',
  'Vitrina El Poblado Motors',
  'Autos del Norte Premium',
  'Surtiautos Occidente',
  'CarMaxi Colombia',
  'Eje Cafetero Automotores',
  'Districars Usados Seleccionados',
  'MotorPlaza Usados Garantizados',
];

const PARTICULAR_NAMES = [
  'Andrés Felipe G.',
  'Camilo Restrepo',
  'Juan Sebastián M.',
  'Laura Valentina R.',
  'Santiago Ospina',
  'Mateo Herrera',
  'Nicolás Vargas',
  'Carolina Mejía',
  'Daniel Alejandro P.',
  'Julián Cárdenas',
  'David Esteban L.',
  'Sofía Montoya',
  'Felipe Arango',
  'Mauricio Gómez',
  'Jorge Iván Zapata',
];

const COLORS_COMMON = [
  'Blanco Perla',
  'Gris Plata',
  'Gris Grafito',
  'Negro Obsidiana',
  'Azul Metálico',
  'Rojo Rubí',
  'Gris Titanio',
  'Beige Arena',
];

const COLORS_SPORT = [
  'Rojo Corsa',
  'Amarillo Racing',
  'Azul Zafiro',
  'Negro Mate',
  'Blanco Alpino',
  'Verde Británico',
  'Naranja Vulcano',
  'Gris Nardo',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)] ?? items[0];
}

function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(rng() * (max - min + 1)) + min;
}

function formatDateCO(date: Date): string {
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = date.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatCop(amount: number): string {
  return `$ ${Math.round(amount).toLocaleString('es-CO')}`;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKeyUTC(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
}

function addDaysUTC(base: Date, days: number): Date {
  return new Date(base.getTime() + days * MS_PER_DAY);
}

function roundPriceCop(cop: number): number {
  if (cop >= 1_000_000_000) {
    return Math.max(10_000_000, Math.round(cop / 10_000_000) * 10_000_000);
  }
  if (cop >= 300_000_000) {
    return Math.max(10_000_000, Math.round(cop / 5_000_000) * 5_000_000);
  }
  if (cop >= 100_000_000) {
    return Math.max(10_000_000, Math.round(cop / 1_000_000) * 1_000_000);
  }
  return Math.max(9_500_000, Math.round(cop / 500_000) * 500_000);
}

/**
 * Remove standalone leading/trailing model years from a displayName so titles
 * never look like "Chevrolet Silverado 2020 2021" or "2016 VW Sharan 2018".
 * Keeps lore parentheticals like "Autobello Piccolina (Fiat 600)" intact!
 */
function stripRedundantYearsFromDisplayName(name: string): string {
  return name
    .replace(/^(?:19[3-9]\d|20[0-2]\d)\s+/i, '')
    .replace(/\s+\((?:19[3-9]\d|20[0-2]\d)(?:\s*[-–]\s*(?:19[3-9]\d|20[0-2]\d))?\)/g, '')
    .replace(/\s+(?:19[3-9]\d|20[0-2]\d)$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getProfileForCar(car: CarModItem, simYear: number): CuratedCarProfile {
  const existing = CAR_MARKET_PROFILES[car.id];
  if (existing) {
    return {
      ...existing,
      yearMin: Math.min(simYear, existing.yearMin),
      yearMax: Math.min(simYear, Math.max(existing.yearMin, existing.yearMax)),
    };
  }
  // Safe fallback if a new mod hasn't been profiled yet
  const lo = Math.min(simYear, car.yearRange?.[0] ?? 2014);
  const hi = Math.min(simYear, Math.max(lo, car.yearRange?.[1] ?? 2022));
  return {
    tier: car.category === 'camion' ? 'camion' : 'medio',
    yearMin: lo,
    yearMax: hi,
    priceMinCop: car.category === 'camion' ? 160_000_000 : 45_000_000,
    priceMaxCop: car.category === 'camion' ? 320_000_000 : 110_000_000,
    kmMin: 20_000,
    kmMax: 160_000,
    trims: ['Full Equipo', 'Base'],
    transmissions: ['Automática', 'Mecánica'],
    fuels: [car.category === 'camion' ? 'Diésel' : 'Gasolina'],
    drivetrains: ['FWD'],
    doors: car.category === 'camion' ? 2 : 4,
  };
}

function buildLocation(rng: () => number): { department: string; city: string; neighborhood: string } {
  const totalWeight = COLOMBIA_LOCATIONS.reduce((acc, loc) => acc + loc.weight, 0);
  let r = rng() * totalWeight;
  for (const loc of COLOMBIA_LOCATIONS) {
    r -= loc.weight;
    if (r <= 0) {
      return {
        department: loc.department,
        city: loc.city,
        neighborhood: pick(rng, loc.neighborhoods),
      };
    }
  }
  const fallback = COLOMBIA_LOCATIONS[0];
  return {
    department: fallback.department,
    city: fallback.city,
    neighborhood: fallback.neighborhoods[0],
  };
}

function buildLegalStatus(
  rng: () => number,
  simToday: Date,
  carYear: number,
  isNewCar: boolean,
  tier: MarketTier
): { soat: PaperStatusInfo; tecno: PaperStatusInfo; pricePenaltyFactor: number } {
  const simYear = simToday.getUTCFullYear();
  let pricePenaltyFactor = 1;

  // SOAT (Annual mandatory in Colombia)
  let soat: PaperStatusInfo;
  if (isNewCar) {
    const exp = addDaysUTC(simToday, randInt(rng, 320, 364));
    soat = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
  } else {
    const roll = rng();
    const expiredChance = tier === 'nicho' || tier === 'coleccion' ? 0.14 : tier === 'exotico' ? 0.06 : 0.09;
    if (roll < expiredChance) {
      const exp = addDaysUTC(simToday, -randInt(rng, 8, 195));
      soat = { status: 'vencido', label: `Vencido (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
      pricePenaltyFactor *= 0.96;
    } else if (roll < expiredChance + 0.13) {
      const exp = addDaysUTC(simToday, randInt(rng, 3, 28));
      soat = { status: 'por_vencer', label: `Próximo a vencer (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
    } else {
      const exp = addDaysUTC(simToday, randInt(rng, 35, 355));
      soat = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
    }
  }

  // Revisión Técnico-Mecánica (Ley 2294 de 2023: 5 años para >=2023, 6 años para <2023)
  const exemptYears = carYear >= 2023 ? 5 : 6;
  const firstRtmYear = carYear + exemptYears;
  let tecno: PaperStatusInfo;
  if (simYear < firstRtmYear || isNewCar) {
    tecno = {
      status: 'exento',
      label: `Exento Ley 2294 hasta ${firstRtmYear}`,
    };
  } else {
    const roll = rng();
    const expiredChance = tier === 'nicho' || tier === 'coleccion' ? 0.15 : 0.1;
    if (roll < expiredChance) {
      const exp = addDaysUTC(simToday, -randInt(rng, 10, 210));
      tecno = { status: 'vencido', label: `Vencida (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
      pricePenaltyFactor *= 0.95;
    } else if (roll < expiredChance + 0.12) {
      const exp = addDaysUTC(simToday, randInt(rng, 4, 29));
      tecno = { status: 'por_vencer', label: `Próxima a vencer (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
    } else {
      const exp = addDaysUTC(simToday, randInt(rng, 35, 355));
      tecno = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
    }
  }

  return { soat, tecno, pricePenaltyFactor };
}

function buildConditionProfile(
  rng: () => number,
  profile: CuratedCarProfile,
  ageYears: number,
  isNewCar: boolean
): {
  tirePercent: number;
  tireCondition: string;
  paintCondition: string;
  interiorCondition: string;
  ownersLabel: string;
  insurableLabel: string;
  inspectionNote: string;
  extras: string[];
  conditionPriceFactor: number;
} {
  if (isNewCar) {
    return {
      tirePercent: 100,
      tireCondition: 'Llantas nuevas de fábrica (100%)',
      paintCondition: 'Pintura original de vitrina 0 km',
      interiorCondition: 'Interior nuevo con plásticos de fábrica',
      ownersLabel: '0 dueños (Vehículo nuevo)',
      insurableLabel: 'Asegurable 100% — Garantía de fábrica',
      inspectionNote: 'Entrega inmediata con factura de concesionario',
      extras: ['Garantía de fábrica', '2 llaves originales + manuales', 'Película de seguridad incluida'],
      conditionPriceFactor: 1.0,
    };
  }

  const isSporty = profile.tier === 'exotico' || profile.tier === 'coleccion' || profile.doors <= 3;
  const isUtility = profile.tier === 'camion' || profile.drivetrains.includes('4x4');

  const tireBrands = isSporty
    ? ['Michelin Pilot Sport 4S', 'Pirelli P Zero', 'Continental SportContact', 'Yokohama Advan']
    : isUtility
      ? ['BFGoodrich All-Terrain', 'Bridgestone Dueler', 'Toyo Open Country', 'Goodyear Wrangler']
      : ['Michelin Primacy', 'Bridgestone Turanza', 'Hankook Kinergy', 'Goodyear Assurance', 'Kumho Ecsta'];
  const tireBrand = pick(rng, tireBrands);
  const tirePercent =
    profile.tier === 'exotico' ? randInt(rng, 70, 98) : randInt(rng, 32, 95);

  let tireCondition: string;
  if (tirePercent >= 85) {
    tireCondition = `Llantas al ${tirePercent}% (${tireBrand}, casi nuevas)`;
  } else if (tirePercent >= 65) {
    tireCondition = `Llantas al ${tirePercent}% (${tireBrand} en muy buen estado)`;
  } else if (tirePercent >= 48) {
    tireCondition = `Llantas al ${tirePercent}% (delanteras ${Math.min(95, tirePercent + 12)}%, traseras ${Math.max(30, tirePercent - 8)}%)`;
  } else {
    tireCondition = `Llantas al ${tirePercent}% (próximas a cambio, ya descontado en precio)`;
  }

  const paintRoll = rng();
  let paintCondition: string;
  let conditionPriceFactor = 1.0;
  if ((profile.tier === 'exotico' || profile.tier === 'coleccion') && paintRoll < 0.62) {
    paintCondition = 'PPF frontal completo + recubrimiento cerámico, pintura de concurso';
    conditionPriceFactor *= 1.03;
  } else if (paintRoll < 0.44) {
    paintCondition = 'Pintura original 100% sin repintes ni choques';
    conditionPriceFactor *= 1.02;
  } else if (paintRoll < 0.72) {
    paintCondition = 'Excelente estado estético, retoque menor en bómper delantero';
  } else if (paintRoll < 0.88) {
    paintCondition = 'Rayones leves de parqueadero normales por el año';
    conditionPriceFactor *= 0.97;
  } else if (paintRoll < 0.96) {
    paintCondition = 'Desgaste leve de barniz en techo/capó, estructura perfecta';
    conditionPriceFactor *= 0.94;
  } else {
    paintCondition = 'Detalles de latonería/pintura para consentir (precio ajustado)';
    conditionPriceFactor *= 0.9;
  }

  const interiorPool =
    profile.tier === 'exotico' || profile.tier === 'premium'
      ? [
          'Cojinería en cuero impecable con memorias y calefacción',
          'Interior Alcántara y fibra de carbono en estado 9.5/10',
          'Cuero original muy cuidado, desgaste mínimo en pétalo lateral',
          'Tapicería en cuero bitono, aire acondicionado bi-zona al 100%',
        ]
      : profile.tier === 'coleccion'
        ? [
            'Interior original de época conservado con tapicería original',
            'Cojinería restaurada fiel al diseño de fábrica',
            'Tablero e instrumentos originales funcionando al 100%',
          ]
        : [
            'Cojinería en cuero original sin rotos, A/C enfriando al 100%',
            'Tapicería en tela original limpia, nunca fumadores',
            'Interior en muy buen estado, tapetes termoformados incluidos',
            'Desgaste normal en silla del conductor, tablero impecable',
            'Interior funcional y completo, aire acondicionado recién cargado',
          ];
  const interiorCondition = pick(rng, interiorPool);

  const ownersLabel =
    ageYears <= 4
      ? rng() < 0.68
        ? 'Único dueño'
        : 'Segundo dueño'
      : ageYears <= 10
        ? pick(rng, ['Único dueño', 'Segundo dueño', 'Segundo dueño', 'Tercer dueño'])
        : pick(rng, ['Segundo dueño', 'Tercer dueño', 'Coleccionista (historial verificado)']);

  const insRoll = rng();
  let insurableLabel: string;
  if (profile.tier === 'exotico' || profile.tier === 'coleccion') {
    insurableLabel = 'Póliza de colección / vehículo especial — Historial limpio';
  } else if (insRoll < 0.8) {
    insurableLabel = 'Asegurable 100% — Sin reclamaciones';
  } else if (insRoll < 0.94) {
    insurableLabel = 'Asegurable — Reclamación menor estética en bómper';
    conditionPriceFactor *= 0.96;
  } else {
    insurableLabel = 'No asegurable / Salvamento reparado (precio de oportunidad)';
    conditionPriceFactor *= 0.84;
  }

  const inspectionNote = pick(rng, [
    'Peritaje AutoMás o Sura donde el comprador desee',
    'Mantenimientos al día en concesionario con facturas',
    'Aceite, filtros y pastillas de freno recién cambiados',
    'Listo para peritaje en cualquier centro autorizado',
    'Sincronización y mantenimiento preventivo reciente',
  ]);

  const extrasPool = [
    'Polarizado nanocerámico',
    '2 llaves originales + manuales',
    'Cámara de reversa y sensores',
    'Rines de lujo',
    'Batería nueva con garantía',
    'Tapetes termoformados',
  ];
  if (ageYears <= 12) {
    extrasPool.push('Apple CarPlay / Android Auto', 'Luces LED / Bi-Xenón', 'Sensores de punto ciego');
  }
  if (isUtility && profile.priceMaxCop >= 220_000_000 && rng() < 0.25) {
    extrasPool.push('Blindaje Nivel 2+ certificado');
  }
  if (isSporty) {
    extrasPool.push('Sistema de escape deportivo', 'Carpeta histórica de mantenimientos');
  }

  const extras: string[] = [];
  const extrasCount = randInt(rng, 2, 4);
  for (let i = 0; i < extrasCount * 2 && extras.length < extrasCount; i++) {
    const candidate = pick(rng, extrasPool);
    if (!extras.includes(candidate)) extras.push(candidate);
  }
  if (tirePercent < 45) conditionPriceFactor *= 0.97;

  return {
    tirePercent,
    tireCondition,
    paintCondition,
    interiorCondition,
    ownersLabel,
    insurableLabel,
    inspectionNote,
    extras,
    conditionPriceFactor,
  };
}

function buildDescription(
  rng: () => number,
  listing: {
    displayName: string;
    year: number;
    mileageKm: number;
    ownersLabel: string;
    tireCondition: string;
    paintCondition: string;
    soat: PaperStatusInfo;
    tecno: PaperStatusInfo;
    insurableLabel: string;
    inspectionNote: string;
    sellerType: SellerType;
    hasPriceDrop: boolean;
    priceTagNote: MarketListing['priceTagNote'];
    isNewCar: boolean;
    tier: MarketTier;
  }
): string {
  if (listing.isNewCar) {
    return `${listing.displayName} ${listing.year} 0 km disponible para entrega inmediata. Recibimos tu usado en parte de pago y contamos con planes de financiación.`;
  }

  const openings =
    listing.tier === 'exotico' || listing.tier === 'coleccion'
      ? [
          `Ejemplar de colección: ${listing.displayName} modelo ${listing.year} con apenas ${listing.mileageKm.toLocaleString('es-CO')} km certificados.`,
          `Unidad muy escasa en Colombia: ${listing.displayName} ${listing.year}, ${listing.ownersLabel.toLowerCase()}, guardado siempre bajo techo.`,
        ]
      : listing.sellerType === 'Concesionario'
        ? [
            `Excelente ${listing.displayName} modelo ${listing.year} con ${listing.mileageKm.toLocaleString('es-CO')} km certificados.`,
            `Vehículo seleccionado de vitrina: ${listing.displayName} ${listing.year}, ${listing.ownersLabel.toLowerCase()}.`,
            `Disponible para entrega inmediata ${listing.displayName} ${listing.year}. Recibimos usado en parte de pago.`,
          ]
        : [
            `Vendo hermoso ${listing.displayName} ${listing.year} por motivo de viaje, ${listing.ownersLabel.toLowerCase()}.`,
            `Se vende ${listing.displayName} modelo ${listing.year} muy bien tenido (${listing.mileageKm.toLocaleString('es-CO')} km reales).`,
            `Oportunidad: ${listing.displayName} ${listing.year}, ${listing.ownersLabel.toLowerCase()}, traspaso inmediato directo con propietario.`,
          ];

  const parts = [
    pick(rng, openings),
    `${listing.paintCondition}.`,
    `${listing.tireCondition}.`,
    `${listing.inspectionNote}.`,
  ];

  if (listing.soat.status === 'vencido' || listing.tecno.status === 'vencido') {
    parts.push('Se entrega con descuento ya aplicado para renovar documentos al traspaso.');
  } else {
    parts.push('Papeles completamente al día e impuestos pagos, listo para traspaso inmediato.');
  }

  if (listing.hasPriceDrop) {
    parts.push('Acaba de bajar de precio para venta rápida.');
  }

  if (listing.priceTagNote === 'Recibo menor valor') {
    parts.push('Escucho ofertas serias o recibo vehículo comercial de menor valor.');
  } else if (listing.priceTagNote === 'Precio fijo') {
    parts.push('Precio fijo, solo personas realmente interesadas.');
  }

  return parts.join(' ');
}

function createSingleListing(
  car: CarModItem,
  profile: CuratedCarProfile,
  spawnDate: Date,
  simToday: Date,
  dayIndex: number,
  slotIndex: number,
  photoVariantOffset: number,
  rng: () => number
): { listing: MarketListing; ttlDays: number } {
  const simYear = simToday.getUTCFullYear();
  const year = randInt(rng, profile.yearMin, profile.yearMax);
  const ageYears = Math.max(0, simYear - year);
  const yearSpan = Math.max(1, profile.yearMax - profile.yearMin);
  // 0.0 = oldest year of generation, 1.0 = newest year of generation
  const yearFreshness = profile.yearMax === profile.yearMin ? 0.5 : (year - profile.yearMin) / yearSpan;

  const isNewCar =
    ageYears === 0 &&
    profile.yearMax >= simYear &&
    profile.tier !== 'exotico' &&
    profile.tier !== 'coleccion' &&
    rng() < 0.24;

  // Mileage strictly within the car's curated real-world range, correlated inversely with yearFreshness
  let mileageKm = 0;
  if (!isNewCar) {
    const kmSpread = profile.kmMax - profile.kmMin;
    const baseKmFactor = (1 - yearFreshness) * 0.55 + rng() * 0.45;
    const rawKm = profile.kmMin + kmSpread * Math.max(0.02, Math.min(0.98, baseKmFactor));
    mileageKm = Math.max(500, Math.round(rawKm / 100) * 100);
  }

  // Legal papers & physical condition
  const { soat, tecno, pricePenaltyFactor } = buildLegalStatus(rng, simToday, year, isNewCar, profile.tier);
  const cond = buildConditionProfile(rng, profile, ageYears, isNewCar);

  // Price strictly anchored to the car's curated real COP band [priceMinCop, priceMaxCop]
  const kmQuality =
    profile.kmMax > profile.kmMin
      ? 1 - (mileageKm - profile.kmMin) / (profile.kmMax - profile.kmMin)
      : 0.5;
  const qualityScore = Math.max(0, Math.min(1, yearFreshness * 0.48 + kmQuality * 0.32 + rng() * 0.2));
  const rawModelPrice = profile.priceMinCop + (profile.priceMaxCop - profile.priceMinCop) * qualityScore;
  const sellerPricingFactor = 0.93 + rng() * 0.14;
  const adjustedCop = rawModelPrice * pricePenaltyFactor * cond.conditionPriceFactor * sellerPricingFactor;
  const clampedCop = Math.max(
    profile.priceMinCop * 0.85,
    Math.min(profile.priceMaxCop * 1.12, adjustedCop)
  );
  const initialPriceCop = roundPriceCop(clampedCop);

  // Realistic Days-on-Market from tier dynamics + pricing competitiveness
  const dynamics = TIER_DYNAMICS[profile.tier];
  let ttlDays = randInt(rng, dynamics.domRange[0], dynamics.domRange[1]);
  if (sellerPricingFactor < 0.97) ttlDays = Math.max(2, Math.round(ttlDays * 0.65));
  if (sellerPricingFactor > 1.04) ttlDays = Math.round(ttlDays * 1.38);
  if (soat.status === 'vencido' || tecno.status === 'vencido') ttlDays = Math.round(ttlDays * 1.25);

  const daysOnMarket = Math.max(0, Math.round((simToday.getTime() - spawnDate.getTime()) / MS_PER_DAY));

  // Price drop if sitting unsold for >= 12 days
  let priceCop = initialPriceCop;
  let previousPriceCop: number | undefined;
  if (daysOnMarket >= 12 && rng() < 0.42) {
    const discount = 0.04 + rng() * 0.07;
    const lowered = roundPriceCop(initialPriceCop * (1 - discount));
    if (lowered < initialPriceCop) {
      previousPriceCop = initialPriceCop;
      priceCop = lowered;
    }
  }

  const loc = buildLocation(rng);
  const isDealer =
    isNewCar ||
    (profile.tier === 'exotico'
      ? rng() < 0.78
      : profile.tier === 'premium' || profile.tier === 'camion'
        ? rng() < 0.54
        : rng() < 0.36);
  const sellerType: SellerType = isDealer ? 'Concesionario' : 'Particular';
  const sellerName = isDealer ? pick(rng, DEALERSHIPS) : pick(rng, PARTICULAR_NAMES);
  const sellerRating = isDealer
    ? `${(4.5 + rng() * 0.5).toFixed(1)} ★ · Verificado`
    : `${(4.2 + rng() * 0.7).toFixed(1)} ★ · Particular`;

  const trim = pick(rng, profile.trims);
  const transmission = pick(rng, profile.transmissions);
  const fuel = pick(rng, profile.fuels);
  const drivetrain = pick(rng, profile.drivetrains);
  const doors = profile.doors;
  const color = pick(
    rng,
    profile.tier === 'exotico' || profile.tier === 'coleccion' ? COLORS_SPORT : COLORS_COMMON
  );
  const plateDigit = randInt(rng, 0, 9);
  const plateCity = pick(rng, [
    'Bogotá D.C.',
    'Medellín',
    'Envigado',
    'Cali',
    'Chía',
    'Sabaneta',
    'Manizales',
    'Barranquilla',
    'Funza',
  ]);
  const transferStatus = isNewCar
    ? 'Matrícula nueva a tu nombre'
    : pick(rng, [
        'Traspaso inmediato · Impuestos al día',
        'Listo para traspaso · Sin prenda',
        'Traspaso inmediato · Impuestos al día',
        'Prenda bancaria (se levanta al pagar)',
      ]);

  const priceTagNote: MarketListing['priceTagNote'] = isNewCar
    ? 'Financiable'
    : isDealer && rng() < 0.55
      ? 'Financiable'
      : pick(rng, ['Negociable', 'Negociable', 'Recibo menor valor', 'Precio fijo']);

  // Ensure distinct lead photo when the same car appears twice in the marketplace
  const basePhotos = (
    car.galleryUrls && car.galleryUrls.length > 0 ? car.galleryUrls : [car.realImageUrl]
  ).filter(Boolean);
  const shift = basePhotos.length > 1 ? photoVariantOffset % basePhotos.length : 0;
  const photos = [...basePhotos.slice(shift), ...basePhotos.slice(0, shift)];

  const publishedLabel =
    daysOnMarket === 0
      ? 'Publicado hoy'
      : daysOnMarket === 1
        ? 'Publicado ayer'
        : daysOnMarket < 30
          ? `Publicado hace ${daysOnMarket} días`
          : `Publicado hace ${Math.floor(daysOnMarket / 30)} ${Math.floor(daysOnMarket / 30) === 1 ? 'mes' : 'meses'}`;

  const cleanDisplayName = stripRedundantYearsFromDisplayName(car.displayName);
  const transCode = transmission === 'Automática' ? 'AT' : transmission === 'Secuencial' ? 'SEQ' : 'MT';
  const title = `${cleanDisplayName} ${year} ${trim} ${transCode}`;

  const description = buildDescription(rng, {
    displayName: cleanDisplayName,
    year,
    mileageKm,
    ownersLabel: cond.ownersLabel,
    tireCondition: cond.tireCondition,
    paintCondition: cond.paintCondition,
    soat,
    tecno,
    insurableLabel: cond.insurableLabel,
    inspectionNote: cond.inspectionNote,
    sellerType,
    hasPriceDrop: Boolean(previousPriceCop),
    priceTagNote,
    isNewCar,
    tier: profile.tier,
  });

  const dateTag = `${spawnDate.getUTCFullYear()}${String(spawnDate.getUTCMonth() + 1).padStart(2, '0')}${String(spawnDate.getUTCDate()).padStart(2, '0')}`;

  return {
    ttlDays,
    listing: {
      id: `tc-${dateTag}-${dayIndex}-${slotIndex}-${car.id.slice(0, 12)}`,
      vehicleType: 'car',
      carId: car.id,
      carZipName: car.zipName,
      carSource: car.source,
      gameSource: 'BeamNG.drive',
      brand: car.brand,
      displayName: cleanDisplayName,
      title,
      trim,
      year,
      mileageKm,
      isNewCar,
      priceCop,
      previousPriceCop,
      priceTagNote,
      tier: profile.tier,
      photos,
      gamePreviewUrl: car.gamePreviewUrl,
      department: loc.department,
      city: loc.city,
      neighborhood: loc.neighborhood,
      locationLabel: `${loc.neighborhood} - ${loc.city}`,
      plateDigit,
      plateCity,
      transferStatus,
      soat,
      tecno,
      color,
      transmission,
      fuel,
      drivetrain,
      doors,
      tirePercent: cond.tirePercent,
      tireCondition: cond.tireCondition,
      paintCondition: cond.paintCondition,
      interiorCondition: cond.interiorCondition,
      ownersLabel: cond.ownersLabel,
      insurableLabel: cond.insurableLabel,
      inspectionNote: cond.inspectionNote,
      extras: cond.extras,
      sellerType,
      sellerName,
      sellerRating,
      isFeatured: isDealer && rng() < 0.32,
      daysOnMarket,
      publishedLabel,
      description,
    },
  };
}

/**
 * Generate the realistic active Colombian & international used-car marketplace
 * using individual curated profiles for all 439 vehicles.
 */
export function generateMarketListings(
  cars: CarModItem[],
  baseDateKey: string,
  dayOffset = 0
): { simDateLabel: string; listings: MarketListing[] } {
  const baseDate = parseDateKeyUTC(baseDateKey);
  const simToday = addDaysUTC(baseDate, dayOffset);
  const simYear = simToday.getUTCFullYear();

  if (cars.length === 0) {
    return { simDateLabel: formatDateCO(simToday), listings: [] };
  }

  const weightedPool = cars.map((car) => {
    const profile = getProfileForCar(car, simYear);
    return {
      car,
      profile,
      weight: TIER_DYNAMICS[profile.tier].spawnWeight,
    };
  });
  const totalWeight = weightedPool.reduce((sum, item) => sum + item.weight, 0);

  const pickWeightedEntry = (rng: () => number) => {
    let r = rng() * totalWeight;
    for (const item of weightedPool) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return weightedPool[0];
  };

  const activeListings: MarketListing[] = [];
  const activeCountByCarId = new Map<string, number>();
  const rollingDays = 110;

  for (let age = rollingDays; age >= 0; age--) {
    const spawnDate = addDaysUTC(simToday, -age);
    const dayKey = `${spawnDate.getUTCFullYear()}-${spawnDate.getUTCMonth() + 1}-${spawnDate.getUTCDate()}`;
    const dayRng = mulberry32(hashString(`tucarro-beamng-v2:${dayKey}`));

    const dailySpawns = randInt(dayRng, 4, 7);
    for (let slot = 0; slot < dailySpawns; slot++) {
      const { car, profile } = pickWeightedEntry(dayRng);
      const existingCount = activeCountByCarId.get(car.id) ?? 0;
      const maxPerCar = TIER_DYNAMICS[profile.tier].maxActivePerCar;
      const { listing, ttlDays } = createSingleListing(
        car,
        profile,
        spawnDate,
        simToday,
        rollingDays - age,
        slot,
        existingCount,
        dayRng
      );
      if (age < ttlDays && existingCount < maxPerCar) {
        activeListings.push(listing);
        activeCountByCarId.set(car.id, existingCount + 1);
      }
    }
  }

  activeListings.sort((a, b) => {
    const scoreA = (a.isFeatured ? -12 : 0) + a.daysOnMarket + (hashString(a.id) % 9);
    const scoreB = (b.isFeatured ? -12 : 0) + b.daysOnMarket + (hashString(b.id) % 9);
    return scoreA - scoreB;
  });

  return {
    simDateLabel: formatDateCO(simToday),
    listings: activeListings,
  };
}

// ---------------------------------------------------------------------------
// MOTORCYCLE MARKETPLACE ENGINE (GP Bikes + BeamNG.drive — TuCarro Motos CO)
// ---------------------------------------------------------------------------

const MOTO_DEALERSHIPS = [
  'MotoZone Colombia Usados',
  'BikerHouse Medellín Vitrina',
  'Superbikes Bogotá Certificados',
  'MotoClub Usados Garantizados',
  'Poblado Riders Premium',
  'FullGas Motos & Pista',
  'Eje Cafetero Motos Usadas',
  'Ruedas del Norte Motos',
];

const MOTO_COLORS_STREET = [
  'Negro Mate',
  'Rojo Racing',
  'Azul Yamaha',
  'Blanco Perla',
  'Gris Nardo',
  'Negro Brillante',
  'Azul Metálico',
  'Verde Kawasaki',
];

const MOTO_COLORS_ADV_SPORT = [
  'Rojo Ducati',
  'Tricolor HRC',
  'Azul / Blanco Motorsport',
  'Naranja KTM',
  'Verde Lima Racing',
  'Amarillo GP',
  'Negro Carbón',
  'Gris Titanio',
];

const MOTO_PLATE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const MOTO_TIER_DYNAMICS: Record<
  Exclude<MarketTier, 'camion'>,
  { spawnWeight: number; domRange: [number, number]; maxActivePerMoto: number }
> = {
  masivo: { spawnWeight: 7.5, domRange: [2, 13], maxActivePerMoto: 2 },
  medio: { spawnWeight: 4.2, domRange: [6, 22], maxActivePerMoto: 2 },
  premium: { spawnWeight: 2.3, domRange: [12, 36], maxActivePerMoto: 1 },
  nicho: { spawnWeight: 1.35, domRange: [16, 48], maxActivePerMoto: 1 },
  coleccion: { spawnWeight: 0.55, domRange: [22, 65], maxActivePerMoto: 1 },
  exotico: { spawnWeight: 0.22, domRange: [30, 82], maxActivePerMoto: 1 },
};

function roundMotoPriceCop(cop: number): number {
  if (cop >= 300_000_000) {
    return Math.max(5_000_000, Math.round(cop / 5_000_000) * 5_000_000);
  }
  if (cop >= 80_000_000) {
    return Math.max(5_000_000, Math.round(cop / 1_000_000) * 1_000_000);
  }
  if (cop >= 18_000_000) {
    return Math.max(5_000_000, Math.round(cop / 500_000) * 500_000);
  }
  return Math.max(2_500_000, Math.round(cop / 200_000) * 200_000);
}

function getProfileForMoto(moto: MotoModItem, simYear: number): CuratedMotoProfile {
  const existing = MOTO_MARKET_PROFILES[moto.id];
  if (existing) {
    return {
      ...existing,
      yearMin: Math.min(simYear, existing.yearMin),
      yearMax: Math.min(simYear, Math.max(existing.yearMin, existing.yearMax)),
    };
  }
  const lo = Math.min(simYear, moto.yearRange?.[0] ?? 2018);
  const hi = Math.min(simYear, Math.max(lo, moto.yearRange?.[1] ?? 2024));
  return {
    tier: 'medio',
    cc: moto.cc || 250,
    bikeStyle: moto.bikeStyle || 'Naked',
    yearMin: lo,
    yearMax: hi,
    priceMinCop: 12_000_000,
    priceMaxCop: 28_000_000,
    kmMin: 5_000,
    kmMax: 45_000,
    trims: ['ABS', 'Standard'],
    transmissions: moto.cc === 0 ? ['Automática'] : ['Mecánica'],
    fuels: moto.cc === 0 ? ['Eléctrico'] : ['Gasolina'],
  };
}

function buildMotoLegalStatus(
  rng: () => number,
  simToday: Date,
  motoYear: number,
  isNewMoto: boolean,
  tier: Exclude<MarketTier, 'camion'>
): { soat: PaperStatusInfo; tecno: PaperStatusInfo; pricePenaltyFactor: number } {
  const simYear = simToday.getUTCFullYear();
  let pricePenaltyFactor = 1;

  // SOAT (mandatory annual in Colombia for motorcycles)
  let soat: PaperStatusInfo;
  if (isNewMoto) {
    const exp = addDaysUTC(simToday, randInt(rng, 320, 364));
    soat = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
  } else {
    const roll = rng();
    const expiredChance = tier === 'coleccion' || tier === 'nicho' ? 0.16 : 0.11;
    if (roll < expiredChance) {
      const exp = addDaysUTC(simToday, -randInt(rng, 8, 180));
      soat = { status: 'vencido', label: `Vencido (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
      pricePenaltyFactor *= 0.96;
    } else if (roll < expiredChance + 0.14) {
      const exp = addDaysUTC(simToday, randInt(rng, 4, 28));
      soat = { status: 'por_vencer', label: `Próximo a vencer (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
    } else {
      const exp = addDaysUTC(simToday, randInt(rng, 35, 355));
      soat = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
    }
  }

  // Revisión Técnico-Mecánica para motos en Colombia: exenta solo los primeros 2 años
  const firstRtmYear = motoYear + 2;
  let tecno: PaperStatusInfo;
  if (simYear < firstRtmYear || isNewMoto) {
    tecno = {
      status: 'exento',
      label: `Exento 2 años hasta ${firstRtmYear}`,
    };
  } else {
    const roll = rng();
    const expiredChance = tier === 'coleccion' || tier === 'nicho' ? 0.16 : 0.11;
    if (roll < expiredChance) {
      const exp = addDaysUTC(simToday, -randInt(rng, 10, 190));
      tecno = { status: 'vencido', label: `Vencida (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
      pricePenaltyFactor *= 0.95;
    } else if (roll < expiredChance + 0.13) {
      const exp = addDaysUTC(simToday, randInt(rng, 4, 29));
      tecno = { status: 'por_vencer', label: `Próxima a vencer (${formatDateCO(exp)})`, expiryDate: formatDateCO(exp) };
    } else {
      const exp = addDaysUTC(simToday, randInt(rng, 35, 355));
      tecno = { status: 'vigente', label: `Vigente hasta ${formatDateCO(exp)}`, expiryDate: formatDateCO(exp) };
    }
  }

  return { soat, tecno, pricePenaltyFactor };
}

function buildMotoConditionProfile(
  rng: () => number,
  moto: MotoModItem,
  profile: CuratedMotoProfile,
  ageYears: number,
  isNewMoto: boolean
): {
  tirePercent: number;
  tireCondition: string;
  driveChainPercent: number;
  driveChainCondition: string;
  paintCondition: string;
  interiorCondition: string;
  ownersLabel: string;
  insurableLabel: string;
  inspectionNote: string;
  extras: string[];
  conditionPriceFactor: number;
} {
  const isElectric = profile.cc === 0 || profile.bikeStyle === 'Eléctrica';
  const isScooter = profile.bikeStyle === 'Scooter';
  const isTrackOrSuperbike =
    profile.bikeStyle === 'Superbike' || profile.bikeStyle === 'Pista / GP' || profile.bikeStyle === 'Deportiva';
  const isTrail = profile.bikeStyle === 'Enduro / Cross' || profile.bikeStyle === 'Adventure / Touring';

  if (isNewMoto) {
    return {
      tirePercent: 100,
      tireCondition: 'Llantas nuevas de fábrica (100% delantera y trasera)',
      driveChainPercent: 100,
      driveChainCondition: isElectric
        ? 'Transmisión eléctrica directa 0 km con garantía'
        : isScooter
          ? 'Correa CVT y variador nuevos de concesionario (100%)'
          : 'Kit de arrastre nuevo de fábrica (100%)',
      paintCondition: 'Carenaje, tanque y chasis intactos 0 km',
      interiorCondition: 'Tablero digital, mandos y asiento nuevos de fábrica',
      ownersLabel: '0 dueños (Moto nueva)',
      insurableLabel: 'Asegurable 100% — Garantía de concesionario',
      inspectionNote: 'Entrega inmediata con factura, SOAT y matrícula nueva',
      extras: ['Garantía oficial', '2 llaves originales + manuales', 'Kit de herramientas original'],
      conditionPriceFactor: 1.0,
    };
  }

  const tireBrands = isTrackOrSuperbike
    ? ['Pirelli Diablo Rosso IV', 'Michelin Power GP', 'Metzeler Sportec M9 RR', 'Bridgestone Battlax S22']
    : isTrail
      ? ['Pirelli Scorpion Rally', 'Metzeler Karoo', 'Michelin Anakee Adventure', 'Dunlop Trailmax']
      : ['Michelin Pilot Street', 'Pirelli Angel City', 'Dunlop Arrowmax', 'Metzeler Roadtec', 'CST / Timsun'];
  const tireBrand = pick(rng, tireBrands);
  const tirePercent = profile.tier === 'exotico' ? randInt(rng, 70, 98) : randInt(rng, 35, 95);

  const frontPct = Math.min(98, tirePercent + randInt(rng, 3, 12));
  const rearPct = Math.max(28, tirePercent - randInt(rng, 2, 10));
  const tireCondition =
    tirePercent >= 82
      ? `Llantas al ${tirePercent}% (${tireBrand}, del. ${frontPct}% / tras. ${rearPct}%)`
      : tirePercent >= 55
        ? `Llantas al ${tirePercent}% (${tireBrand} en buen estado, del. ${frontPct}% / tras. ${rearPct}%)`
        : `Llantas al ${tirePercent}% (trasera al ${rearPct}%, próxima a cambio)`;

  const driveChainPercent = randInt(rng, 45, 96);
  const driveChainCondition = isElectric
    ? `Batería y controlador al ${Math.max(82, driveChainPercent)}% de salud, cargador original`
    : isScooter
      ? `Correa CVT y rodillos al ${driveChainPercent}%, transmisión suave sin vibraciones`
      : `Kit de arrastre (cadena, piñón y corona) al ${driveChainPercent}%, recién tensado y lubricado`;

  let conditionPriceFactor = 1.0;
  const paintRoll = rng();
  let paintCondition: string;
  if (moto.customTag && paintRoll < 0.55) {
    paintCondition = `Estética personalizada (${moto.customTag}), pintura y detalles cuidados sin caídas`;
    conditionPriceFactor *= 1.02;
  } else if (paintRoll < 0.45) {
    paintCondition = 'Pintura y carenajes originales 100%, nunca caída ni chocada';
    conditionPriceFactor *= 1.02;
  } else if (paintRoll < 0.78) {
    paintCondition = 'Muy buen estado estético, mínimos detalles normales de uso en ciudad';
  } else {
    paintCondition = 'Raspones leves en tapas laterales/tanque, chasis y barras rectas';
    conditionPriceFactor *= 0.94;
  }

  const interiorCondition = driveChainCondition;

  const ownersLabel =
    ageYears <= 3
      ? rng() < 0.7
        ? 'Único dueño'
        : 'Segundo dueño'
      : pick(rng, ['Único dueño', 'Segundo dueño', 'Segundo dueño', 'Tercer dueño']);

  const insurableLabel =
    profile.bikeStyle === 'Pista / GP'
      ? 'Uso pista / competición — Manifiesto de importación verificado'
      : rng() < 0.85
        ? 'Asegurable 100% — Sin siniestros ni reclamaciones'
        : 'Sin prenda — Historial RUNT limpio verificable';

  const inspectionNote = pick(rng, [
    'Aceite sintético Motul/Yamalube y filtro recién cambiados',
    'Mantenimientos al día en taller especializado con historial',
    'Frenos (pastillas y líquido) recién revisados, lista para viajar',
    'Sincronización, bujías y calibración de válvulas recientes',
    'Peritaje donde el comprador desee, motor sereno sin fugas',
  ]);

  const extrasPool = ['2 llaves originales', 'Luz LED principal', 'Frenos ABS', 'Mantenimiento reciente'];
  if (isTrackOrSuperbike) {
    extrasPool.push('Escape deportivo Akrapovič / SC', 'Sliders de motor y ejes', 'Quickshifter', 'Protector de radiador');
  } else if (isTrail) {
    extrasPool.push('Defensas laterales', 'Exploradoras LED', 'Parrilla / Maletero', 'Hand savers');
  } else {
    extrasPool.push('Sliders protectores', 'Alarma / GPS satelital', 'Parrilla trasera', 'Espejos deportivos');
  }
  if (moto.customTag) {
    extrasPool.push(`Preparación estilo ${moto.customTag}`);
  }

  const extras: string[] = [];
  const extrasCount = randInt(rng, 2, 4);
  for (let i = 0; i < extrasCount * 2 && extras.length < extrasCount; i++) {
    const candidate = pick(rng, extrasPool);
    if (!extras.includes(candidate)) extras.push(candidate);
  }
  if (tirePercent < 45) conditionPriceFactor *= 0.97;

  return {
    tirePercent,
    tireCondition,
    driveChainPercent,
    driveChainCondition,
    paintCondition,
    interiorCondition,
    ownersLabel,
    insurableLabel,
    inspectionNote,
    extras,
    conditionPriceFactor,
  };
}

function createSingleMotoListing(
  moto: MotoModItem,
  profile: CuratedMotoProfile,
  spawnDate: Date,
  simToday: Date,
  dayIndex: number,
  slotIndex: number,
  photoVariantOffset: number,
  rng: () => number
): { listing: MarketListing; ttlDays: number } {
  const simYear = simToday.getUTCFullYear();
  const year = randInt(rng, profile.yearMin, profile.yearMax);
  const ageYears = Math.max(0, simYear - year);
  const yearSpan = Math.max(1, profile.yearMax - profile.yearMin);
  const yearFreshness = profile.yearMax === profile.yearMin ? 0.5 : (year - profile.yearMin) / yearSpan;

  const isNewMoto =
    ageYears === 0 &&
    profile.yearMax >= simYear &&
    profile.tier !== 'exotico' &&
    profile.tier !== 'coleccion' &&
    rng() < 0.18;

  let mileageKm = 0;
  if (!isNewMoto) {
    const kmSpread = profile.kmMax - profile.kmMin;
    const baseKmFactor = (1 - yearFreshness) * 0.52 + rng() * 0.48;
    const rawKm = profile.kmMin + kmSpread * Math.max(0.02, Math.min(0.98, baseKmFactor));
    mileageKm = Math.max(200, Math.round(rawKm / 100) * 100);
  }

  const { soat, tecno, pricePenaltyFactor } = buildMotoLegalStatus(rng, simToday, year, isNewMoto, profile.tier);
  const cond = buildMotoConditionProfile(rng, moto, profile, ageYears, isNewMoto);

  const kmQuality =
    profile.kmMax > profile.kmMin
      ? 1 - (mileageKm - profile.kmMin) / (profile.kmMax - profile.kmMin)
      : 0.5;
  const qualityScore = Math.max(0, Math.min(1, yearFreshness * 0.48 + kmQuality * 0.32 + rng() * 0.2));
  const rawModelPrice = profile.priceMinCop + (profile.priceMaxCop - profile.priceMinCop) * qualityScore;
  const sellerPricingFactor = 0.93 + rng() * 0.14;
  const adjustedCop = rawModelPrice * pricePenaltyFactor * cond.conditionPriceFactor * sellerPricingFactor;
  const clampedCop = Math.max(
    profile.priceMinCop * 0.85,
    Math.min(profile.priceMaxCop * 1.12, adjustedCop)
  );
  const initialPriceCop = roundMotoPriceCop(clampedCop);

  const dynamics = MOTO_TIER_DYNAMICS[profile.tier];
  let ttlDays = randInt(rng, dynamics.domRange[0], dynamics.domRange[1]);
  if (sellerPricingFactor < 0.97) ttlDays = Math.max(2, Math.round(ttlDays * 0.68));
  if (sellerPricingFactor > 1.04) ttlDays = Math.round(ttlDays * 1.35);
  if (soat.status === 'vencido' || tecno.status === 'vencido') ttlDays = Math.round(ttlDays * 1.2);

  const daysOnMarket = Math.max(0, Math.round((simToday.getTime() - spawnDate.getTime()) / MS_PER_DAY));

  let priceCop = initialPriceCop;
  let previousPriceCop: number | undefined;
  if (daysOnMarket >= 10 && rng() < 0.4) {
    const discount = 0.04 + rng() * 0.07;
    const lowered = roundMotoPriceCop(initialPriceCop * (1 - discount));
    if (lowered < initialPriceCop) {
      previousPriceCop = initialPriceCop;
      priceCop = lowered;
    }
  }

  const loc = buildLocation(rng);
  const isDealer =
    isNewMoto ||
    (profile.tier === 'exotico'
      ? rng() < 0.72
      : profile.tier === 'premium'
        ? rng() < 0.48
        : rng() < 0.28);
  const sellerType: SellerType = isDealer ? 'Concesionario' : 'Particular';
  const sellerName = isDealer ? pick(rng, MOTO_DEALERSHIPS) : pick(rng, PARTICULAR_NAMES);
  const sellerRating = isDealer
    ? `${(4.5 + rng() * 0.5).toFixed(1)} ★ · Vitrina Motos`
    : `${(4.2 + rng() * 0.7).toFixed(1)} ★ · Motero Particular`;

  const trim = pick(rng, profile.trims);
  const transmission = pick(rng, profile.transmissions);
  const fuel = pick(rng, profile.fuels);
  const color = pick(
    rng,
    profile.bikeStyle === 'Superbike' || profile.bikeStyle === 'Pista / GP' || profile.bikeStyle === 'Adventure / Touring'
      ? MOTO_COLORS_ADV_SPORT
      : MOTO_COLORS_STREET
  );

  const plateDigit = randInt(rng, 0, 9);
  const plateLetter = pick(rng, MOTO_PLATE_LETTERS);
  const plateCity = pick(rng, [
    'Medellín',
    'Bogotá D.C.',
    'Envigado',
    'Sabaneta',
    'Cali',
    'Chía',
    'Manizales',
    'Pereira',
    'Bucaramanga',
  ]);
  const plateLabel = `Placa terminada en ${plateDigit}${plateLetter} · ${plateCity}`;

  const transferStatus = isNewMoto
    ? 'Matrícula nueva a tu nombre'
    : profile.bikeStyle === 'Pista / GP'
      ? 'Manifiesto de importación · Contrato de compraventa'
      : pick(rng, [
          'Traspaso inmediato · Impuestos y semaforización al día',
          'Listo para traspaso · Sin multas ni comparendos',
          'Traspaso inmediato · Impuestos al día',
        ]);

  const priceTagNote: MarketListing['priceTagNote'] = isNewMoto
    ? 'Financiable'
    : isDealer && rng() < 0.45
      ? 'Financiable'
      : pick(rng, ['Negociable', 'Negociable', 'Recibo menor valor', 'Precio fijo']);

  const basePhotos = (
    moto.galleryUrls && moto.galleryUrls.length > 0 ? moto.galleryUrls : [moto.realImageUrl]
  ).filter(Boolean);
  const shift = basePhotos.length > 1 ? photoVariantOffset % basePhotos.length : 0;
  const photos = [...basePhotos.slice(shift), ...basePhotos.slice(0, shift)];

  const publishedLabel =
    daysOnMarket === 0
      ? 'Publicado hoy'
      : daysOnMarket === 1
        ? 'Publicado ayer'
        : daysOnMarket < 30
          ? `Publicado hace ${daysOnMarket} días`
          : `Publicado hace ${Math.floor(daysOnMarket / 30)} ${Math.floor(daysOnMarket / 30) === 1 ? 'mes' : 'meses'}`;

  const cleanDisplayName = stripRedundantYearsFromDisplayName(moto.displayName);
  const title = `${cleanDisplayName} ${year}`;

  const descParts = [
    isNewMoto
      ? `${cleanDisplayName} ${year} 0 km lista para estrenar con garantía oficial.`
      : `Vendo ${cleanDisplayName} modelo ${year}${moto.customTag ? ` (estilo ${moto.customTag})` : ''} con ${mileageKm.toLocaleString('es-CO')} km reales, ${cond.ownersLabel.toLowerCase()}.`,
    `${cond.paintCondition}.`,
    `${cond.tireCondition}.`,
    `${cond.driveChainCondition}.`,
    `${cond.inspectionNote}.`,
    soat.status === 'vencido' || tecno.status === 'vencido'
      ? 'Precio ya ajustado por renovación de documentos al traspaso.'
      : 'SOAT y papeles al día, lista para traspaso inmediato.',
  ];
  if (previousPriceCop) descParts.push('Recién rebajada para venta rápida.');

  const dateTag = `${spawnDate.getUTCFullYear()}${String(spawnDate.getUTCMonth() + 1).padStart(2, '0')}${String(spawnDate.getUTCDate()).padStart(2, '0')}`;

  return {
    ttlDays,
    listing: {
      id: `tcm-${dateTag}-${dayIndex}-${slotIndex}-${moto.id.slice(0, 14)}`,
      vehicleType: 'moto',
      carId: moto.id,
      carZipName: moto.sourceName,
      carSource: 'mods',
      gameSource: moto.game,
      brand: moto.brand,
      displayName: cleanDisplayName,
      customTag: moto.customTag,
      title,
      trim,
      year,
      mileageKm,
      isNewCar: isNewMoto,
      priceCop,
      previousPriceCop,
      priceTagNote,
      tier: profile.tier,
      photos,
      gamePreviewUrl: moto.gamePreviewUrl,
      department: loc.department,
      city: loc.city,
      neighborhood: loc.neighborhood,
      locationLabel: `${loc.neighborhood} - ${loc.city}`,
      plateDigit,
      plateLabel,
      plateCity,
      transferStatus,
      soat,
      tecno,
      color,
      transmission,
      fuel,
      drivetrain: 'RWD',
      doors: 0,
      cc: profile.cc,
      bikeStyle: profile.bikeStyle,
      driveChainPercent: cond.driveChainPercent,
      driveChainCondition: cond.driveChainCondition,
      tirePercent: cond.tirePercent,
      tireCondition: cond.tireCondition,
      paintCondition: cond.paintCondition,
      interiorCondition: cond.interiorCondition,
      ownersLabel: cond.ownersLabel,
      insurableLabel: cond.insurableLabel,
      inspectionNote: cond.inspectionNote,
      extras: cond.extras,
      sellerType,
      sellerName,
      sellerRating,
      isFeatured: isDealer && rng() < 0.3,
      daysOnMarket,
      publishedLabel,
      description: descParts.join(' '),
    },
  };
}

/**
 * Generate the realistic active Colombian & international motorcycle marketplace
 * (~45–50 active bikes out of ~220 total, rotating automatically every real calendar day).
 */
export function generateMotoListings(
  motos: MotoModItem[],
  baseDateKey: string,
  dayOffset = 0
): { simDateLabel: string; listings: MarketListing[] } {
  const baseDate = parseDateKeyUTC(baseDateKey);
  const simToday = addDaysUTC(baseDate, dayOffset);
  const simYear = simToday.getUTCFullYear();

  if (motos.length === 0) {
    return { simDateLabel: formatDateCO(simToday), listings: [] };
  }

  const weightedPool = motos.map((moto) => {
    const profile = getProfileForMoto(moto, simYear);
    return {
      moto,
      profile,
      weight: MOTO_TIER_DYNAMICS[profile.tier].spawnWeight,
    };
  });
  const totalWeight = weightedPool.reduce((sum, item) => sum + item.weight, 0);

  const pickWeightedEntry = (rng: () => number) => {
    let r = rng() * totalWeight;
    for (const item of weightedPool) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return weightedPool[0];
  };

  const activeListings: MarketListing[] = [];
  const activeCountByMotoId = new Map<string, number>();
  const rollingDays = 85;

  for (let age = rollingDays; age >= 0; age--) {
    const spawnDate = addDaysUTC(simToday, -age);
    const dayKey = `${spawnDate.getUTCFullYear()}-${spawnDate.getUTCMonth() + 1}-${spawnDate.getUTCDate()}`;
    const dayRng = mulberry32(hashString(`tucarro-motos-v1:${dayKey}`));

    // Tuned so ~45-50 bikes stay active simultaneously out of ~220 total
    const dailySpawns = randInt(dayRng, 2, 4);
    for (let slot = 0; slot < dailySpawns; slot++) {
      const { moto, profile } = pickWeightedEntry(dayRng);
      const existingCount = activeCountByMotoId.get(moto.id) ?? 0;
      const maxPerMoto = MOTO_TIER_DYNAMICS[profile.tier].maxActivePerMoto;
      const { listing, ttlDays } = createSingleMotoListing(
        moto,
        profile,
        spawnDate,
        simToday,
        rollingDays - age,
        slot,
        existingCount,
        dayRng
      );
      if (age < ttlDays && existingCount < maxPerMoto) {
        activeListings.push(listing);
        activeCountByMotoId.set(moto.id, existingCount + 1);
      }
    }
  }

  activeListings.sort((a, b) => {
    const scoreA = (a.isFeatured ? -12 : 0) + a.daysOnMarket + (hashString(a.id) % 9);
    const scoreB = (b.isFeatured ? -12 : 0) + b.daysOnMarket + (hashString(b.id) % 9);
    return scoreA - scoreB;
  });

  return {
    simDateLabel: formatDateCO(simToday),
    listings: activeListings,
  };
}
