import type { CarModItem } from '@/types/mods';

export type MarketTier = 'masivo' | 'medio' | 'premium' | 'nicho' | 'exotico';
export type LegalStatus = 'vigente' | 'por_vencer' | 'vencido' | 'exento';
export type SellerType = 'Concesionario' | 'Particular';
export type TransmissionType = 'Automática' | 'Mecánica' | 'Secuencial';
export type FuelType = 'Gasolina' | 'Diésel' | 'Híbrido' | 'Eléctrico';

export interface PaperStatusInfo {
  status: LegalStatus;
  label: string;
  expiryDate?: string; // DD/MM/AAAA
}

export interface MarketListing {
  id: string;
  carId: string;
  carZipName: string;
  carSource: CarModItem['source'];
  brand: string;
  displayName: string;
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
  plateCity: string;
  transferStatus: string;
  soat: PaperStatusInfo;
  tecno: PaperStatusInfo;
  color: string;
  transmission: TransmissionType;
  fuel: FuelType;
  drivetrain: '4x2' | '4x4' | 'AWD' | 'RWD' | 'FWD';
  doors: number;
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
  carId: string;
  carZipName: string;
  displayName: string;
  title: string;
  brand: string;
  year: number;
  mileageKm: number;
  paidCop: number;
  resaleEstimateCop: number;
  purchasedAt: string;
  photo: string;
  locationLabel: string;
  color: string;
  plateDigit: number;
  soatLabel: string;
  tecnoLabel: string;
  tireCondition: string;
}

const MS_PER_DAY = 86_400_000;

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
    neighborhoods: ['Usaquén', 'Chapinero', 'Suba', 'Cedritos', 'Chicó Norte', 'Kennedy', 'Colina Campestre', 'Fontibón', 'Teusaquillo'],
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

interface CarEconomics {
  tier: MarketTier;
  spawnWeight: number;
  baseNewPriceCop: number;
  minYear: number;
  maxYear: number;
  kmPerYear: [number, number];
  domRange: [number, number];
  isSportOrExotic: boolean;
  isSuvOrPickup: boolean;
  isElectric: boolean;
  isDieselLikely: boolean;
  isClassic: boolean;
}

/**
 * Classify each BeamNG vehicle (real-world mod or BeamNG vanilla/lore vehicle)
 * into realistic Colombian & international market behavior.
 */
function inferCarEconomics(car: CarModItem, simYear: number): CarEconomics {
  const text = `${car.brand} ${car.displayName} ${car.realCarQuery}`.toLowerCase();
  const isTruck = car.category === 'camion';

  // Detect explicit 4-digit year in displayName if yearRange isn't provided
  const explicitYearMatch = car.displayName.match(/\b(19[3-9]\d|20[0-2]\d)\b/);
  let minYear = car.yearRange?.[0] ?? (explicitYearMatch ? Number(explicitYearMatch[1]) : 2012);
  let maxYear = car.yearRange?.[1] ?? (explicitYearMatch ? Math.min(simYear, Number(explicitYearMatch[1]) + 3) : Math.min(simYear, 2024));
  if (minYear > simYear) minYear = simYear;
  if (maxYear > simYear) maxYear = simYear;
  if (maxYear < minYear) maxYear = minYear;

  const isClassic = maxYear <= 1995;
  const isElectric = /\b(id\.3|taycan|e-tron|tesla|model [3syx]|rivian|beam-e|ev\b|electric|ioniq 5|leaf)\b/.test(text);
  const isSuvOrPickup =
    isTruck ||
    /\b(suv|pickup|hilux|ranger|tacoma|silverado|f-150|f-250|ram|tahoe|suburban|yukon|escalade|land cruiser|prado|fortuner|duster|bronco|defender|wrangler|gladiator|cherokee|explorer|highlander|rav4|roamer|hopper|d-series|patrol|g-class|x5|x6|x7|q7|cayenne|urus|cullinan|saveiro|apache|topkick|kodiak|montero|pajero|jimny|forester|outback|tiguan|touareg|haval)\b/.test(
      text
    );
  const isDieselLikely =
    isTruck ||
    /\b(hilux|land cruiser|prado|fortuner|ranger|d-max|l200|defender|sprinter|ducato|transit|gazelle|kamaz|kraz|ural|man |scania|freightliner|kenworth|percheron|topkick|kodiak|t-series|md-series|stambecco)\b/.test(
      text
    );

  // Tier 5: Ultra-rare Exotics, Hypercars, Ultra-Luxury & Formula Racing
  if (
    /\b(bugatti|veyron|chiron|mclaren w1|mclaren p1|mclaren 720|mclaren|ferrari|lamborghini|revuelto|aventador|murci|hurac|pagani|koenigsegg|hennessey|venom f5|rolls-royce|cullinan|phantom|bentley|scintilla|bolide|formula 1|formula one|f2004|fr22|porsche 956|group c|ford gt|aston martin|valkyrie)\b/.test(
      text
    )
  ) {
    const isHyper = /\b(bugatti|veyron|chiron|mclaren w1|revuelto|f40|venom f5|pagani|koenigsegg|sf90|scintilla|cullinan|f2004|formula 1)\b/.test(
      text
    );
    return {
      tier: 'exotico',
      spawnWeight: isHyper ? 0.08 : 0.24,
      baseNewPriceCop: isHyper ? 4_800_000_000 : 1_650_000_000,
      minYear: Math.max(minYear, isClassic ? minYear : 2012),
      maxYear,
      kmPerYear: [1200, 4200],
      domRange: [45, 115],
      isSportOrExotic: true,
      isSuvOrPickup,
      isElectric,
      isDieselLikely: false,
      isClassic,
    };
  }

  // Tier 3: Premium / Executive / German & Sports Icons
  if (
    /\b(bmw|mercedes|amg|audi|porsche|lexus|land rover|range rover|jaguar|cadillac|lotus|maserati|infiniti|acura|volvo|lincoln|etk|supra|gt-r|skyline|corvette|shelby|hellcat|mustang|camaro|challenger|charger|bastion|sbr4)\b/.test(
      text
    )
  ) {
    const isSportsIcon = /\b(porsche|amg|m3|m4|m5|m8|rs[356]|gt-r|corvette|lotus|mustang|camaro|challenger|supra|sbr4)\b/.test(
      text
    );
    return {
      tier: 'premium',
      spawnWeight: isClassic ? 1.2 : 2.3,
      baseNewPriceCop: isSportsIcon ? 420_000_000 : 285_000_000,
      minYear,
      maxYear,
      kmPerYear: isSportsIcon ? [4500, 10500] : [9000, 15000],
      domRange: [14, 48],
      isSportOrExotic: isSportsIcon,
      isSuvOrPickup,
      isElectric,
      isDieselLikely,
      isClassic,
    };
  }

  // Tier 1: High-volume Colombian market leaders (fast rotation!)
  if (
    /\b(renault|dacia|chevrolet|chevy|mazda|toyota|kia|suzuki|nissan|hyundai|ford|volkswagen|vw)\b/.test(
      text
    ) &&
    !isTruck &&
    !isClassic
  ) {
    const isBudgetCity = /\b(spark|beat|picanto|sandero|logan|clio|kwid|march|swift|aveo|sail|gol|polo|fiesta|i10|i20|casper|rocky|carry|city|onix|celerio|alto)\b/.test(
      text
    );
    const isHighEndMass = /\b(land cruiser|prado|fortuner|hilux|tacoma|tundra|silverado|tahoe|suburban|f-150|f-250|bronco|explorer|highlander|raptor|gr yaris|gr86|golf gti|golf r|id\.3)\b/.test(
      text
    );
    return {
      tier: 'masivo',
      spawnWeight: isBudgetCity ? 10.5 : isHighEndMass ? 5.2 : 7.8,
      baseNewPriceCop: isBudgetCity ? 68_000_000 : isHighEndMass ? 260_000_000 : 128_000_000,
      minYear,
      maxYear,
      kmPerYear: isBudgetCity ? [12500, 18500] : [10500, 16500],
      domRange: isBudgetCity ? [2, 11] : [4, 16],
      isSportOrExotic: /\b(gr |gti|type r|rs|st|mx-5|miata|86|brz)\b/.test(text),
      isSuvOrPickup,
      isElectric,
      isDieselLikely,
      isClassic,
    };
  }

  // Tier 4: Niche / Slow-selling / Eastern European / French / Subaru / Vintage / BeamNG quirkies
  if (
    /\b(subaru|citro|peugeot|alfa romeo|skoda|škoda|fiat|daewoo|lada|gaz|uaz|vaz|zaz|kamaz|kraz|ural|zil|maz|trabant|wartburg|moskvitch|saab|opel|seat|smart|daihatsu|autobello|burnside|soliad|pigeon|wigeon|kart|buggy|barstow|bluebuck|moonhawk|nine|legran|wendover)\b/.test(
      text
    ) ||
    isClassic ||
    isTruck
  ) {
    const isHeavyTruck = isTruck;
    return {
      tier: 'nicho',
      spawnWeight: isHeavyTruck ? 0.55 : /\b(subaru|peugeot|citro|fiat|skoda|škoda)\b/.test(text) ? 1.7 : 1.0,
      baseNewPriceCop: isHeavyTruck ? 340_000_000 : isClassic ? 72_000_000 : 118_000_000,
      minYear,
      maxYear,
      kmPerYear: isClassic ? [3500, 8500] : isHeavyTruck ? [22000, 38000] : [9500, 15000],
      domRange: [20, 72],
      isSportOrExotic: /\b(impreza|wrx|sti|vts|gti|abarth|barstow|moonhawk)\b/.test(text),
      isSuvOrPickup,
      isElectric,
      isDieselLikely,
      isClassic,
    };
  }

  // Tier 2: Solid mid-market (Honda, Jeep, Mitsubishi, Dodge, RAM, GMC, Gavril, Ibishu, Cherrier, Hirochi)
  return {
    tier: 'medio',
    spawnWeight: 3.4,
    baseNewPriceCop: isSuvOrPickup ? 215_000_000 : 125_000_000,
    minYear,
    maxYear,
    kmPerYear: [10000, 16000],
    domRange: [8, 30],
    isSportOrExotic: /\b(type r|s2000|nsx|rx-7|evo|lancer|integra|civic si|240sx|bx-series)\b/.test(text),
    isSuvOrPickup,
    isElectric,
    isDieselLikely,
    isClassic,
  };
}

function roundToHalfMillion(cop: number): number {
  if (cop >= 500_000_000) {
    return Math.max(10_000_000, Math.round(cop / 5_000_000) * 5_000_000);
  }
  if (cop >= 120_000_000) {
    return Math.max(10_000_000, Math.round(cop / 1_000_000) * 1_000_000);
  }
  return Math.max(9_500_000, Math.round(cop / 500_000) * 500_000);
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
    const expiredChance = tier === 'nicho' ? 0.14 : tier === 'exotico' ? 0.06 : 0.09;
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
    const expiredChance = tier === 'nicho' ? 0.16 : 0.1;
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
  econ: CarEconomics,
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

  // Tires
  const tireBrands = econ.isSportOrExotic
    ? ['Michelin Pilot Sport 4S', 'Pirelli P Zero', 'Continental SportContact', 'Yokohama Advan']
    : econ.isSuvOrPickup
      ? ['BFGoodrich All-Terrain', 'Bridgestone Dueler', 'Toyo Open Country', 'Goodyear Wrangler']
      : ['Michelin Primacy', 'Bridgestone Turanza', 'Hankook Kinergy', 'Goodyear Assurance', 'Kumho Ecsta'];
  const tireBrand = pick(rng, tireBrands);
  const tirePercent = randInt(rng, 30, 95);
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

  // Paint & body
  const paintRoll = rng();
  let paintCondition: string;
  let conditionPriceFactor = 1.0;
  if (econ.tier === 'exotico' && paintRoll < 0.55) {
    paintCondition = 'PPF frontal completo + recubrimiento cerámico, sin repintes';
    conditionPriceFactor *= 1.03;
  } else if (paintRoll < 0.42) {
    paintCondition = 'Pintura original 100% sin repintes ni choques';
    conditionPriceFactor *= 1.02;
  } else if (paintRoll < 0.68) {
    paintCondition = 'Excelente estado estético, retoque menor en bómper delantero';
  } else if (paintRoll < 0.86) {
    paintCondition = 'Rayones leves de parqueadero normales por el año';
    conditionPriceFactor *= 0.97;
  } else if (paintRoll < 0.95) {
    paintCondition = 'Desgaste leve de barniz en techo/capó, línea estructural perfecta';
    conditionPriceFactor *= 0.93;
  } else {
    paintCondition = 'Detalles de latonería/pintura para consentir (precio ajustado)';
    conditionPriceFactor *= 0.88;
  }

  // Interior
  const interiorPool = econ.tier === 'exotico' || econ.tier === 'premium'
    ? [
        'Cojinería en cuero impecable con memorias y calefacción',
        'Interior Alcántara y fibra de carbono en estado 9.5/10',
        'Cuero original muy cuidado, desgaste mínimo en pétalo lateral',
        'Tapicería en cuero bitono, aire acondicionado bi-zona al 100%',
      ]
    : [
        'Cojinería en cuero original sin rotos, A/C enfriando al 100%',
        'Tapicería en tela original limpia, nunca fumadores',
        'Interior en muy buen estado, tapetes termoformados incluidos',
        'Desgaste normal en silla del conductor, tablero impecable',
        'Interior funcional y completo, aire acondicionado recién cargado',
      ];
  const interiorCondition = pick(rng, interiorPool);

  // Owners & insurability
  const ownersLabel =
    ageYears <= 4
      ? rng() < 0.68
        ? 'Único dueño'
        : 'Segundo dueño'
      : ageYears <= 10
        ? pick(rng, ['Único dueño', 'Segundo dueño', 'Segundo dueño', 'Tercer dueño'])
        : pick(rng, ['Segundo dueño', 'Tercer dueño', '4+ dueños (historial limpio)']);

  const insRoll = rng();
  let insurableLabel: string;
  if (insRoll < 0.78) {
    insurableLabel = 'Asegurable 100% — Sin reclamaciones';
  } else if (insRoll < 0.93) {
    insurableLabel = 'Asegurable — Reclamación menor estética en bómper';
    conditionPriceFactor *= 0.96;
  } else {
    insurableLabel = 'No asegurable / Salvamento reparado (precio de oportunidad)';
    conditionPriceFactor *= 0.78;
  }

  const inspectionNote = pick(rng, [
    'Peritaje AutoMás o Sura donde el comprador desee',
    'Mantenimientos al día en concesionario con historial',
    'Aceite, filtros y pastillas de freno recién cambiados',
    'Listo para peritaje en cualquier centro autorizado',
    'Sincronización y mantenimiento preventivo reciente',
  ]);

  // Extras
  const extrasPool = [
    'Polarizado nanocerámico',
    '2 llaves originales + manuales',
    'Cámara de reversa y sensores',
    'Apple CarPlay / Android Auto',
    'Sunroof / Techo panorámico',
    'Rines de lujo',
    'Batería nueva con garantía',
    'Sensores de punto ciego',
    'Tapetes termoformados',
    'Luces LED / Bi-Xenón',
  ];
  if (econ.isSuvOrPickup && (econ.tier === 'premium' || econ.baseNewPriceCop >= 200_000_000) && rng() < 0.25) {
    extrasPool.push('Blindaje Nivel 2+ certificado');
  }
  if (econ.isSportOrExotic) {
    extrasPool.push('Sistema de escape deportivo', 'Levas de cambio al timón');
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
  }
): string {
  if (listing.isNewCar) {
    return `${listing.displayName} ${listing.year} 0 km disponible para entrega inmediata. Recibimos tu usado en parte de pago y contamos con planes de financiación hasta del 100%.`;
  }

  const openings =
    listing.sellerType === 'Concesionario'
      ? [
          `Excelente ${listing.displayName} modelo ${listing.year} con ${listing.mileageKm.toLocaleString('es-CO')} km certificados.`,
          `Vehículo seleccionado de vitrina: ${listing.displayName} ${listing.year}, ${listing.ownersLabel.toLowerCase()}.`,
          `Disponible para entrega inmediata ${listing.displayName} ${listing.year}. Recibimos usado en parte de pago.`,
        ]
      : [
          `Vendo hermoso ${listing.displayName} ${listing.year} por motivo de viaje, ${listing.ownersLabel.toLowerCase()}.`,
          `Se vende ${listing.displayName} modelo ${listing.year} de uso familiar, muy consentido (${listing.mileageKm.toLocaleString('es-CO')} km reales).`,
          `Oportunidad: ${listing.displayName} ${listing.year}, ${listing.ownersLabel.toLowerCase()}, traspaso inmediato y directo con propietario.`,
          `Pongo en venta mi ${listing.displayName} ${listing.year} para cambio de gama. Muy bien tenido.`,
        ];

  const parts = [pick(rng, openings), `${listing.paintCondition}.`, `${listing.tireCondition}.`, `${listing.inspectionNote}.`];

  if (listing.soat.status === 'vencido' || listing.tecno.status === 'vencido') {
    parts.push('Se entrega con descuento ya aplicado para renovar documentos al momento del traspaso.');
  } else {
    parts.push('Papeles completamente al día e impuestos pagos, listo para traspaso inmediato.');
  }

  if (listing.insurableLabel.startsWith('No asegurable')) {
    parts.push('Precio muy por debajo de Fasecolda por condición de salvamento ya reparado y andando perfecto.');
  }

  if (listing.hasPriceDrop) {
    parts.push('Acaba de bajar de precio para venta rápida esta semana.');
  }

  if (listing.priceTagNote === 'Recibo menor valor') {
    parts.push('Escucho ofertas serias o recibo vehículo comercial de menor valor.');
  } else if (listing.priceTagNote === 'Precio fijo') {
    parts.push('Precio fijo, por favor solo personas realmente interesadas.');
  }

  return parts.join(' ');
}

function createSingleListing(
  car: CarModItem,
  spawnDate: Date,
  simToday: Date,
  dayIndex: number,
  slotIndex: number,
  rng: () => number
): { listing: MarketListing; ttlDays: number } {
  const simYear = simToday.getUTCFullYear();
  const econ = inferCarEconomics(car, simYear);
  const year = randInt(rng, econ.minYear, econ.maxYear);
  const ageYears = Math.max(0, simYear - year);
  const isNewCar = ageYears === 0 && econ.tier !== 'exotico' && rng() < 0.25;

  // Realistic mileage based on age & vehicle class
  let mileageKm = 0;
  if (!isNewCar) {
    const annualKm = randInt(rng, econ.kmPerYear[0], econ.kmPerYear[1]);
    const effectiveAge = Math.max(0.6, ageYears + rng() * 0.8);
    const rawKm = Math.round((effectiveAge * annualKm * (0.72 + rng() * 0.56)) / 100) * 100;
    mileageKm = Math.min(395_000, Math.max(1_800, rawKm));
  }

  // Realistic COP depreciation curve
  // Classics & exotics hold collector value much better than mass commuters
  let depreciatedCop: number;
  if (econ.isClassic) {
    depreciatedCop = econ.baseNewPriceCop * (0.55 + rng() * 0.75);
  } else if (econ.tier === 'exotico') {
    const retention = Math.max(0.48, Math.pow(0.955, ageYears));
    depreciatedCop = econ.baseNewPriceCop * retention;
  } else {
    const annualDrop = econ.tier === 'premium' ? 0.885 : econ.tier === 'masivo' ? 0.915 : 0.895;
    const floorRatio = econ.tier === 'masivo' ? 0.24 : 0.19;
    const retention = Math.max(floorRatio, Math.pow(annualDrop, ageYears));
    depreciatedCop = econ.baseNewPriceCop * retention;
  }

  // Mileage adjustment vs expected average
  const expectedKm = Math.max(10_000, ageYears * ((econ.kmPerYear[0] + econ.kmPerYear[1]) / 2));
  const kmRatio = mileageKm / expectedKm;
  const kmFactor = kmRatio < 0.75 ? 1.07 : kmRatio > 1.35 ? 0.91 : 1.0;

  // Legal papers & physical condition
  const { soat, tecno, pricePenaltyFactor } = buildLegalStatus(rng, simToday, year, isNewCar, econ.tier);
  const cond = buildConditionProfile(rng, econ, ageYears, isNewCar);

  // Seller pricing strategy: bargain (-10%) to optimistic (+13%)
  const sellerPricingFactor = 0.9 + rng() * 0.23;
  const initialPriceCop = roundToHalfMillion(
    depreciatedCop * kmFactor * pricePenaltyFactor * cond.conditionPriceFactor * sellerPricingFactor
  );

  // Realistic Days-on-Market (DOM): bargains sell faster, overpriced & niche cars sit longer!
  let ttlDays = randInt(rng, econ.domRange[0], econ.domRange[1]);
  if (sellerPricingFactor < 0.96) ttlDays = Math.max(2, Math.round(ttlDays * 0.65));
  if (sellerPricingFactor > 1.07) ttlDays = Math.round(ttlDays * 1.45);
  if (soat.status === 'vencido' || tecno.status === 'vencido') ttlDays = Math.round(ttlDays * 1.3);

  const daysOnMarket = Math.max(0, Math.round((simToday.getTime() - spawnDate.getTime()) / MS_PER_DAY));

  // Price drop if sitting on market for a while
  let priceCop = initialPriceCop;
  let previousPriceCop: number | undefined;
  if (daysOnMarket >= 12 && rng() < 0.42) {
    const discount = 0.04 + rng() * 0.07;
    const lowered = roundToHalfMillion(initialPriceCop * (1 - discount));
    if (lowered < initialPriceCop) {
      previousPriceCop = initialPriceCop;
      priceCop = lowered;
    }
  }

  // Location & seller
  const loc = buildLocation(rng);
  const isDealer = isNewCar || (econ.tier === 'exotico' ? rng() < 0.72 : econ.tier === 'premium' ? rng() < 0.55 : rng() < 0.36);
  const sellerType: SellerType = isDealer ? 'Concesionario' : 'Particular';
  const sellerName = isDealer ? pick(rng, DEALERSHIPS) : pick(rng, PARTICULAR_NAMES);
  const sellerRating = isDealer ? `${(4.5 + rng() * 0.5).toFixed(1)} ★ · Verificado` : `${(4.2 + rng() * 0.7).toFixed(1)} ★ · Particular`;

  // Specs
  const transmission: TransmissionType =
    econ.isElectric
      ? 'Automática'
      : econ.tier === 'exotico'
        ? pick(rng, ['Automática', 'Secuencial'])
        : econ.isClassic || (econ.tier === 'masivo' && ageYears >= 7 && rng() < 0.62)
          ? 'Mecánica'
          : rng() < 0.72
            ? 'Automática'
            : 'Mecánica';

  const fuel: FuelType = econ.isElectric
    ? 'Eléctrico'
    : econ.isDieselLikely && rng() < 0.65
      ? 'Diésel'
      : year >= 2021 && !econ.isClassic && rng() < 0.16
        ? 'Híbrido'
        : 'Gasolina';

  const drivetrain: MarketListing['drivetrain'] = econ.isSuvOrPickup
    ? rng() < 0.68
      ? '4x4'
      : '4x2'
    : econ.isSportOrExotic
      ? rng() < 0.55
        ? 'RWD'
        : 'AWD'
      : /\b(subaru|audi|quattro|awd|xdrive|4matic|evo|wrx)\b/i.test(car.displayName)
        ? 'AWD'
        : 'FWD';

  const trimPool = econ.isSportOrExotic
    ? ['Performance', 'Competition', 'Track Pack', 'Sport', 'Carbon Edition']
    : econ.isSuvOrPickup
      ? ['4x4 Full', 'Limited', 'TX-L', 'High Country', 'Touring 4WD', 'Laredo']
      : ['Touring', 'Full Equipo', 'Premier', 'Prime', 'Zen', 'Advance', 'SE', 'LTZ'];
  const trim = pick(rng, trimPool);

  const color = pick(rng, econ.isSportOrExotic ? COLORS_SPORT : COLORS_COMMON);
  const doors = econ.isSportOrExotic && !econ.isSuvOrPickup ? 2 : car.category === 'camion' ? 2 : 4;
  const plateDigit = randInt(rng, 0, 9);
  const plateCity = pick(rng, ['Bogotá D.C.', 'Medellín', 'Envigado', 'Cali', 'Chía', 'Sabaneta', 'Manizales', 'Barranquilla', 'Funza']);
  const transferStatus = isNewCar
    ? 'Matrícula nueva a tu nombre'
    : pick(rng, ['Traspaso inmediato · Impuestos al día', 'Listo para traspaso · Sin prenda', 'Traspaso inmediato · Impuestos al día', 'Prenda bancaria (se levanta al pagar)']);

  const priceTagNote: MarketListing['priceTagNote'] = isNewCar
    ? 'Financiable'
    : isDealer && rng() < 0.6
      ? 'Financiable'
      : pick(rng, ['Negociable', 'Negociable', 'Recibo menor valor', 'Precio fijo']);

  // Rotate photo order from galleryUrls so multiple ads of the same car show different photos!
  const basePhotos = (car.galleryUrls && car.galleryUrls.length > 0 ? car.galleryUrls : [car.realImageUrl]).filter(Boolean);
  const shift = basePhotos.length > 1 ? Math.floor(rng() * basePhotos.length) : 0;
  const photos = [...basePhotos.slice(shift), ...basePhotos.slice(0, shift)];

  const publishedLabel =
    daysOnMarket === 0
      ? 'Publicado hoy'
      : daysOnMarket === 1
        ? 'Publicado ayer'
        : daysOnMarket < 30
          ? `Publicado hace ${daysOnMarket} días`
          : `Publicado hace ${Math.floor(daysOnMarket / 30)} ${Math.floor(daysOnMarket / 30) === 1 ? 'mes' : 'meses'}`;

  const title = `${car.displayName} ${year} ${trim} ${transmission === 'Automática' ? 'AT' : transmission === 'Secuencial' ? 'SEQ' : 'MT'}`;

  const description = buildDescription(rng, {
    displayName: car.displayName,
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
  });

  const dateTag = `${spawnDate.getUTCFullYear()}${String(spawnDate.getUTCMonth() + 1).padStart(2, '0')}${String(spawnDate.getUTCDate()).padStart(2, '0')}`;

  return {
    ttlDays,
    listing: {
      id: `tc-${dateTag}-${dayIndex}-${slotIndex}-${car.id.slice(0, 12)}`,
      carId: car.id,
      carZipName: car.zipName,
      carSource: car.source,
      brand: car.brand,
      displayName: car.displayName,
      title,
      trim,
      year,
      mileageKm,
      isNewCar,
      priceCop,
      previousPriceCop,
      priceTagNote,
      tier: econ.tier,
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
      isFeatured: isDealer && rng() < 0.35,
      daysOnMarket,
      publishedLabel,
      description,
    },
  };
}

/**
 * Generate the realistic active Colombian & international used-car marketplace
 * for `baseDateKey + dayOffset` by simulating a rolling 110-day window.
 * Produces ~90–120 organically rotating vehicles where common brands turn over
 * quickly and rare/exotic or niche vehicles linger realistically.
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

  // Precompute weighted car selection table once
  const weightedPool = cars.map((car) => ({
    car,
    weight: inferCarEconomics(car, simYear).spawnWeight,
  }));
  const totalWeight = weightedPool.reduce((sum, item) => sum + item.weight, 0);

  const pickWeightedCar = (rng: () => number): CarModItem => {
    let r = rng() * totalWeight;
    for (const item of weightedPool) {
      r -= item.weight;
      if (r <= 0) return item.car;
    }
    return weightedPool[0].car;
  };

  const activeListings: MarketListing[] = [];
  const rollingDays = 110;

  for (let age = rollingDays; age >= 0; age--) {
    const spawnDate = addDaysUTC(simToday, -age);
    const dayKey = `${spawnDate.getUTCFullYear()}-${spawnDate.getUTCMonth() + 1}-${spawnDate.getUTCDate()}`;
    const dayRng = mulberry32(hashString(`tucarro-beamng-v1:${dayKey}`));

    // 4 to 7 new cars enter the simulated market each day -> steady state ~95-115 active listings
    const dailySpawns = randInt(dayRng, 4, 7);
    for (let slot = 0; slot < dailySpawns; slot++) {
      const car = pickWeightedCar(dayRng);
      const { listing, ttlDays } = createSingleListing(car, spawnDate, simToday, rollingDays - age, slot, dayRng);
      // Only include listings that haven't "sold" before simToday
      if (age < ttlDays) {
        activeListings.push(listing);
      }
    }
  }

  // Sort default relevance: featured first, then newer arrivals mixed nicely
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
