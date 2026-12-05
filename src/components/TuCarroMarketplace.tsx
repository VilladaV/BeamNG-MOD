import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Filter,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import { TuCarroListingModal } from '@/components/TuCarroListingModal';
import {
  saveMarketplaceState,
  subscribeToMarketplaceState,
  type CloudMarketplaceState,
} from '@/lib/firebase';
import {
  formatCop,
  generateMarketListings,
  generateMotoListings,
  getTodayDateKey,
  type FuelType,
  type GarageVehicle,
  type MarketListing,
  type SellerType,
  type TransmissionType,
} from '@/lib/tucarroMarket';
import type { BikeStyle, CarModItem, MotoModItem } from '@/types/mods';

const STORAGE_KEY = 'beamng-tucarro-state-v1';
const DEFAULT_BALANCE_COP = 180_000_000;

type MarketCategory = 'cars' | 'motos';
type SortMode = 'relevant' | 'price_asc' | 'price_desc' | 'km_asc' | 'newest';
type PriceBand =
  | 'all'
  | 'under40'
  | '40to100'
  | '100to250'
  | '250to600'
  | 'over600'
  | 'moto_under12'
  | 'moto_12to30'
  | 'moto_30to70'
  | 'moto_70to150'
  | 'moto_over150';
type YearBand = 'all' | '2022plus' | '2016to2021' | '2006to2015' | 'classic';
type KmBand =
  | 'all'
  | 'zero'
  | 'under50k'
  | '50kto100k'
  | 'over100k'
  | 'moto_under15k'
  | 'moto_15kto40k'
  | 'moto_over40k';
type CcBand = 'all' | 'under160' | '161to350' | '351to750' | 'over750' | 'electric';

function loadLocalMarketplaceState(): CloudMarketplaceState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CloudMarketplaceState>;
        if (parsed && typeof parsed.balanceCop === 'number') {
          return {
            balanceCop: Math.max(0, Math.round(parsed.balanceCop)),
            purchasedIds: Array.isArray(parsed.purchasedIds) ? parsed.purchasedIds : [],
            favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
            garage: Array.isArray(parsed.garage) ? parsed.garage : [],
            dayOffset: typeof parsed.dayOffset === 'number' && parsed.dayOffset >= 0 ? Math.round(parsed.dayOffset) : 0,
          };
        }
      }
    } catch {
      // Fallback to default state below
    }
  }
  return {
    balanceCop: DEFAULT_BALANCE_COP,
    purchasedIds: [],
    favorites: [],
    garage: [],
    dayOffset: 0,
  };
}

interface TuCarroCardProps {
  listing: MarketListing;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
}

function TuCarroCard({ listing, isFavorite, onToggleFavorite, onOpen }: TuCarroCardProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const photos = listing.photos.length > 0 ? listing.photos : [listing.gamePreviewUrl ?? ''];
  const currentUrl = photos[photoIdx % photos.length];

  const discountPct = listing.previousPriceCop
    ? Math.round(((listing.previousPriceCop - listing.priceCop) / listing.previousPriceCop) * 100)
    : 0;

  const soatDot =
    listing.soat.status === 'vigente'
      ? 'bg-emerald-400'
      : listing.soat.status === 'por_vencer'
        ? 'bg-amber-400'
        : 'bg-rose-500';
  const tecnoDot =
    listing.tecno.status === 'vigente' || listing.tecno.status === 'exento'
      ? 'bg-teal-400'
      : listing.tecno.status === 'por_vencer'
        ? 'bg-amber-400'
        : 'bg-rose-500';

  return (
    <article
      onClick={onOpen}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-[2.5px] border-zinc-900 bg-white shadow-[0_4px_0_#18181b] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_7px_0_#18181b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBE0B]"
    >
      {/* Photo Area (TuCarro 16:10 proportion with hover mini-carousel) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-zinc-900 bg-zinc-200">
        {currentUrl && (
          <img
            src={currentUrl}
            alt={listing.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallback && listing.gamePreviewUrl) {
                img.dataset.fallback = '1';
                img.src = listing.gamePreviewUrl;
              }
            }}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}

        {/* Top-left badges */}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1">
          {discountPct > 0 && (
            <span className="rounded-full border-[1.5px] border-zinc-900 bg-emerald-400 px-2 py-0.5 text-[10px] font-black text-zinc-950 shadow-[0_1.5px_0_#18181b]">
              -{discountPct}% BAJÓ
            </span>
          )}
          {listing.isNewCar && (
            <span className="rounded-full border-[1.5px] border-zinc-900 bg-[#38BDF8] px-2 py-0.5 text-[10px] font-black text-zinc-950 shadow-[0_1.5px_0_#18181b]">
              0 KM
            </span>
          )}
          {listing.tier === 'exotico' && (
            <span className="inline-flex items-center gap-0.5 rounded-full border-[1.5px] border-zinc-900 bg-[#FB7185] px-2 py-0.5 text-[10px] font-black text-white shadow-[0_1.5px_0_#18181b]">
              <Sparkles className="h-2.5 w-2.5" />
              EXÓTICO
            </span>
          )}
          {listing.tier === 'coleccion' && (
            <span className="inline-flex items-center gap-0.5 rounded-full border-[1.5px] border-zinc-900 bg-[#A78BFA] px-2 py-0.5 text-[10px] font-black text-white shadow-[0_1.5px_0_#18181b]">
              COLECCIÓN
            </span>
          )}
          {listing.isFeatured && listing.tier !== 'exotico' && listing.tier !== 'coleccion' && (
            <span className="rounded-full border-[1.5px] border-zinc-900 bg-[#FFE600] px-2 py-0.5 text-[10px] font-black text-zinc-950 shadow-[0_1.5px_0_#18181b]">
              DESTACADO
            </span>
          )}
        </div>

        {/* Favorite Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-zinc-900 shadow-[0_2px_0_#18181b] transition ${
            isFavorite
              ? 'bg-[#FB7185] text-white'
              : 'bg-white/90 text-zinc-700 hover:bg-white hover:text-[#FB7185]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Quick hover prev/next arrows if multiple photos */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
              }}
              aria-label="Foto anterior"
              className="absolute top-1/2 left-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-zinc-900 bg-white/90 text-zinc-900 opacity-0 transition group-hover:opacity-100 hover:bg-[#FFE600]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhotoIdx((i) => (i + 1) % photos.length);
              }}
              aria-label="Foto siguiente"
              className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-zinc-900 bg-white/90 text-zinc-900 opacity-0 transition group-hover:opacity-100 hover:bg-[#FFE600]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-zinc-950/75 px-2 py-0.5 text-[10px] font-bold text-white">
              {(photoIdx % photos.length) + 1}/{photos.length}
            </div>
          </>
        )}
      </div>

      {/* TuCarro Card Body */}
      <div className="flex flex-1 flex-col p-3.5">
        {/* Price */}
        <div>
          {listing.previousPriceCop && (
            <p className="text-[11px] font-bold text-zinc-400 line-through">
              {formatCop(listing.previousPriceCop)}
            </p>
          )}
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-comic-display text-xl font-black tracking-tight text-zinc-950">
              {formatCop(listing.priceCop)}
            </p>
            <span className="shrink-0 text-[10px] font-extrabold text-emerald-700">
              {listing.priceTagNote}
            </span>
          </div>
        </div>

        {/* Year | Mileage line (signature TuCarro metadata) */}
        <p className="mt-1 flex items-center gap-1.5 text-xs font-extrabold text-zinc-700">
          <span>{listing.year}</span>
          <span className="text-zinc-300">|</span>
          <span>
            {listing.isNewCar ? '0 km' : `${listing.mileageKm.toLocaleString('es-CO')} km`}
          </span>
          <span className="text-zinc-300">|</span>
          <span className="truncate font-semibold text-zinc-500">
            {listing.vehicleType === 'moto'
              ? listing.cc && listing.cc > 0
                ? `${listing.cc} cc`
                : 'Eléctrica'
              : listing.transmission}
          </span>
        </p>

        {/* Vehicle Title */}
        <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-zinc-900 group-hover:text-sky-700">
          <span>{listing.title}</span>
          {listing.customTag && (
            <span className="ml-1 text-[11px] font-medium text-zinc-400">
              ({listing.customTag})
            </span>
          )}
        </h3>

        {/* Mini Legal + Tire Status Pills */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-zinc-700">
            <span className={`h-2 w-2 rounded-full ${soatDot}`} />
            SOAT
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-zinc-700">
            <span className={`h-2 w-2 rounded-full ${tecnoDot}`} />
            {listing.tecno.status === 'exento' ? 'Exento' : 'Tecno'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-zinc-700">
            🛞 {listing.tirePercent}%
          </span>
          {listing.vehicleType === 'moto' && listing.driveChainPercent !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-zinc-700">
              ⛓️ {listing.driveChainPercent}%
            </span>
          )}
          {listing.sellerType === 'Concesionario' && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-100 px-2 py-0.5 text-sky-900">
              <BadgeCheck className="h-3 w-3 text-sky-600" />
              Vitrina
            </span>
          )}
        </div>

        {/* Location & Days on Market Footer */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-200 pt-2 text-[11px] font-semibold text-zinc-700">
          <span className="flex min-w-0 items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-zinc-500" />
            <span className="truncate">{listing.locationLabel}</span>
          </span>
          <span className="shrink-0 text-[10px] font-extrabold text-zinc-600">
            {listing.daysOnMarket === 0
              ? 'Hoy'
              : listing.daysOnMarket === 1
                ? 'Ayer'
                : `${listing.daysOnMarket}d`}
          </span>
        </div>
      </div>
    </article>
  );
}

interface TuCarroMarketplaceProps {
  cars: CarModItem[];
  motos: MotoModItem[];
  onClose: () => void;
}

export function TuCarroMarketplace({ cars, motos, onClose }: TuCarroMarketplaceProps) {
  const [marketState, setMarketState] = useState<CloudMarketplaceState>(loadLocalMarketplaceState);
  const stateRef = useRef<CloudMarketplaceState>(marketState);
  const [cloudStatus, setCloudStatus] = useState<'connecting' | 'synced' | 'saving' | 'offline'>(
    'connecting'
  );

  // View controls
  const [category, setCategory] = useState<MarketCategory>('cars');
  const [activeSubView, setActiveSubView] = useState<'market' | 'garage' | 'favorites'>('market');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [customFundsInput, setCustomFundsInput] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // TuCarro Faceted Filters
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('relevant');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [bikeStyleFilter, setBikeStyleFilter] = useState<BikeStyle | 'all'>('all');
  const [ccBand, setCcBand] = useState<CcBand>('all');
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [yearBand, setYearBand] = useState<YearBand>('all');
  const [kmBand, setKmBand] = useState<KmBand>('all');
  const [transFilter, setTransFilter] = useState<TransmissionType | 'all'>('all');
  const [fuelFilter, setFuelFilter] = useState<FuelType | 'all'>('all');
  const [sellerFilter, setSellerFilter] = useState<SellerType | 'all'>('all');
  const [onlyPapersOk, setOnlyPapersOk] = useState(false);
  const [onlyPriceDrops, setOnlyPriceDrops] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Mirror state locally
  useEffect(() => {
    stateRef.current = marketState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(marketState));
    } catch {
      // Ignore quota errors
    }
  }, [marketState]);

  // Real-time Cloud Firestore sync
  useEffect(() => {
    const unsub = subscribeToMarketplaceState({
      onRemoteState: (remote) => {
        stateRef.current = remote;
        setMarketState(remote);
        setCloudStatus('synced');
      },
      onMissingRemote: () => stateRef.current,
      onError: () => setCloudStatus('offline'),
    });
    return () => unsub();
  }, []);

  const commitState = useCallback((next: CloudMarketplaceState) => {
    stateRef.current = next;
    setMarketState(next);
    setCloudStatus('saving');
    void saveMarketplaceState(next)
      .then(() => setCloudStatus('synced'))
      .catch(() => setCloudStatus('offline'));
  }, []);

  // Generate today's realistic Colombian/international market listings (always real calendar date)
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const { simDateLabel, listings: rawCarListings } = useMemo(
    () => generateMarketListings(cars, todayKey, 0),
    [cars, todayKey]
  );
  const { listings: rawMotoListings } = useMemo(
    () => generateMotoListings(motos, todayKey, 0),
    [motos, todayKey]
  );

  const allRawListings = useMemo(
    () => [...rawCarListings, ...rawMotoListings],
    [rawCarListings, rawMotoListings]
  );

  const purchasedSet = useMemo(() => new Set(marketState.purchasedIds), [marketState.purchasedIds]);
  const favoriteSet = useMemo(() => new Set(marketState.favorites), [marketState.favorites]);

  const availableCarListings = useMemo(
    () => rawCarListings.filter((item) => !purchasedSet.has(item.id)),
    [rawCarListings, purchasedSet]
  );
  const availableMotoListings = useMemo(
    () => rawMotoListings.filter((item) => !purchasedSet.has(item.id)),
    [rawMotoListings, purchasedSet]
  );

  const availableListings =
    category === 'motos' ? availableMotoListings : availableCarListings;

  // Facet counts for sidebar
  const departmentCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of availableListings) {
      map.set(l.department, (map.get(l.department) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [availableListings]);

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of availableListings) {
      map.set(l.brand, (map.get(l.brand) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [availableListings]);

  const bikeStyleCounts = useMemo(() => {
    if (category !== 'motos') return [];
    const map = new Map<BikeStyle, number>();
    for (const l of availableMotoListings) {
      if (l.bikeStyle) {
        map.set(l.bikeStyle, (map.get(l.bikeStyle) ?? 0) + 1);
      }
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [availableMotoListings, category]);

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base =
      activeSubView === 'favorites'
        ? [...availableCarListings, ...availableMotoListings].filter((l) => favoriteSet.has(l.id))
        : availableListings;

    const list = base.filter((l) => {
      if (deptFilter !== 'all' && l.department !== deptFilter) return false;
      if (brandFilter !== 'all' && l.brand !== brandFilter) return false;
      if (category === 'motos' && bikeStyleFilter !== 'all' && l.bikeStyle !== bikeStyleFilter) return false;
      if (category === 'motos' && ccBand !== 'all') {
        const cc = l.cc ?? 0;
        if (ccBand === 'electric' && cc !== 0) return false;
        if (ccBand === 'under160' && (cc === 0 || cc > 160)) return false;
        if (ccBand === '161to350' && (cc <= 160 || cc > 350)) return false;
        if (ccBand === '351to750' && (cc <= 350 || cc > 750)) return false;
        if (ccBand === 'over750' && cc <= 750) return false;
      }
      if (transFilter !== 'all' && l.transmission !== transFilter) return false;
      if (fuelFilter !== 'all' && l.fuel !== fuelFilter) return false;
      if (sellerFilter !== 'all' && l.sellerType !== sellerFilter) return false;
      if (onlyPriceDrops && !l.previousPriceCop) return false;
      if (
        onlyPapersOk &&
        (l.soat.status === 'vencido' || l.tecno.status === 'vencido')
      ) {
        return false;
      }

      if (priceBand === 'under40' && l.priceCop > 40_000_000) return false;
      if (priceBand === '40to100' && (l.priceCop < 40_000_000 || l.priceCop > 100_000_000)) return false;
      if (priceBand === '100to250' && (l.priceCop < 100_000_000 || l.priceCop > 250_000_000)) return false;
      if (priceBand === '250to600' && (l.priceCop < 250_000_000 || l.priceCop > 600_000_000)) return false;
      if (priceBand === 'over600' && l.priceCop < 600_000_000) return false;
      if (priceBand === 'moto_under12' && l.priceCop > 12_000_000) return false;
      if (priceBand === 'moto_12to30' && (l.priceCop < 12_000_000 || l.priceCop > 30_000_000)) return false;
      if (priceBand === 'moto_30to70' && (l.priceCop < 30_000_000 || l.priceCop > 70_000_000)) return false;
      if (priceBand === 'moto_70to150' && (l.priceCop < 70_000_000 || l.priceCop > 150_000_000)) return false;
      if (priceBand === 'moto_over150' && l.priceCop < 150_000_000) return false;

      if (yearBand === '2022plus' && l.year < 2022) return false;
      if (yearBand === '2016to2021' && (l.year < 2016 || l.year > 2021)) return false;
      if (yearBand === '2006to2015' && (l.year < 2006 || l.year > 2015)) return false;
      if (yearBand === 'classic' && l.year >= 2006) return false;

      if (kmBand === 'zero' && !l.isNewCar) return false;
      if (kmBand === 'under50k' && l.mileageKm > 50_000) return false;
      if (kmBand === '50kto100k' && (l.mileageKm < 50_000 || l.mileageKm > 100_000)) return false;
      if (kmBand === 'over100k' && l.mileageKm <= 100_000) return false;
      if (kmBand === 'moto_under15k' && l.mileageKm > 15_000) return false;
      if (kmBand === 'moto_15kto40k' && (l.mileageKm < 15_000 || l.mileageKm > 40_000)) return false;
      if (kmBand === 'moto_over40k' && l.mileageKm <= 40_000) return false;

      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.displayName.toLowerCase().includes(q) ||
        (l.customTag?.toLowerCase().includes(q) ?? false) ||
        (l.bikeStyle?.toLowerCase().includes(q) ?? false) ||
        l.brand.toLowerCase().includes(q) ||
        l.locationLabel.toLowerCase().includes(q) ||
        l.department.toLowerCase().includes(q) ||
        l.color.toLowerCase().includes(q) ||
        l.carZipName.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.priceCop - b.priceCop);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.priceCop - a.priceCop);
    if (sortBy === 'km_asc') return [...list].sort((a, b) => a.mileageKm - b.mileageKm);
    if (sortBy === 'newest') return [...list].sort((a, b) => a.daysOnMarket - b.daysOnMarket);
    return list;
  }, [
    activeSubView,
    availableCarListings,
    availableListings,
    availableMotoListings,
    bikeStyleFilter,
    brandFilter,
    category,
    ccBand,
    deptFilter,
    favoriteSet,
    fuelFilter,
    kmBand,
    onlyPapersOk,
    onlyPriceDrops,
    priceBand,
    search,
    sellerFilter,
    sortBy,
    transFilter,
    yearBand,
  ]);

  const selectedListing = useMemo(
    () => allRawListings.find((l) => l.id === selectedListingId) ?? null,
    [allRawListings, selectedListingId]
  );

  const hasActiveFilters =
    deptFilter !== 'all' ||
    brandFilter !== 'all' ||
    bikeStyleFilter !== 'all' ||
    ccBand !== 'all' ||
    priceBand !== 'all' ||
    yearBand !== 'all' ||
    kmBand !== 'all' ||
    transFilter !== 'all' ||
    fuelFilter !== 'all' ||
    sellerFilter !== 'all' ||
    onlyPapersOk ||
    onlyPriceDrops ||
    search.trim() !== '';

  const clearAllFilters = () => {
    setSearch('');
    setDeptFilter('all');
    setBrandFilter('all');
    setBikeStyleFilter('all');
    setCcBand('all');
    setPriceBand('all');
    setYearBand('all');
    setKmBand('all');
    setTransFilter('all');
    setFuelFilter('all');
    setSellerFilter('all');
    setOnlyPapersOk(false);
    setOnlyPriceDrops(false);
  };

  const handleCategorySwitch = (nextCat: MarketCategory) => {
    if (nextCat !== category) {
      setCategory(nextCat);
      setBrandFilter('all');
      setBikeStyleFilter('all');
      setCcBand('all');
      setPriceBand('all');
      setKmBand('all');
      setTransFilter('all');
      setFuelFilter('all');
    }
    setActiveSubView('market');
  };

  const handleToggleFavorite = useCallback(
    (listingId: string) => {
      const cur = stateRef.current;
      const exists = cur.favorites.includes(listingId);
      const nextFavs = exists
        ? cur.favorites.filter((id) => id !== listingId)
        : [...cur.favorites, listingId];
      commitState({ ...cur, favorites: nextFavs });
    },
    [commitState]
  );

  const handleBuyListing = useCallback(
    (listing: MarketListing) => {
      const cur = stateRef.current;
      if (cur.balanceCop < listing.priceCop || cur.purchasedIds.includes(listing.id)) return;
      const garageItem: GarageVehicle = {
        listingId: listing.id,
        vehicleType: listing.vehicleType,
        gameSource: listing.gameSource ?? 'BeamNG.drive',
        carId: listing.carId,
        carZipName: listing.carZipName,
        displayName: listing.displayName,
        ...(listing.customTag ? { customTag: listing.customTag } : {}),
        title: listing.title,
        brand: listing.brand,
        year: listing.year,
        mileageKm: listing.mileageKm,
        ...(listing.cc !== undefined ? { cc: listing.cc } : {}),
        paidCop: listing.priceCop,
        resaleEstimateCop:
          listing.vehicleType === 'moto' && listing.priceCop < 15_000_000
            ? Math.round((listing.priceCop * 0.92) / 200_000) * 200_000
            : Math.round((listing.priceCop * 0.92) / 500_000) * 500_000,
        purchasedAt: simDateLabel,
        photo: listing.photos[0] ?? listing.gamePreviewUrl ?? '',
        locationLabel: listing.locationLabel,
        color: listing.color,
        plateDigit: listing.plateDigit,
        ...(listing.plateLabel ? { plateLabel: listing.plateLabel } : {}),
        soatLabel: listing.soat.label,
        tecnoLabel: listing.tecno.label,
        tireCondition: listing.tireCondition,
      };
      commitState({
        ...cur,
        balanceCop: cur.balanceCop - listing.priceCop,
        purchasedIds: [...cur.purchasedIds, listing.id],
        favorites: cur.favorites.filter((id) => id !== listing.id),
        garage: [garageItem, ...cur.garage],
      });
      setSelectedListingId(null);
      showToast(`🎉 ¡Compraste ${listing.displayName} ${listing.year}! Guardado en Mi Garaje.`);
    },
    [commitState, showToast, simDateLabel]
  );

  const handleSellGarageVehicle = useCallback(
    (vehicle: GarageVehicle) => {
      const cur = stateRef.current;
      commitState({
        ...cur,
        balanceCop: cur.balanceCop + vehicle.resaleEstimateCop,
        garage: cur.garage.filter((g) => g.listingId !== vehicle.listingId),
      });
      showToast(`💵 Vendiste ${vehicle.displayName} por ${formatCop(vehicle.resaleEstimateCop)}.`);
    },
    [commitState, showToast]
  );

  const handleAddBalance = (deltaCop: number) => {
    const cur = stateRef.current;
    commitState({
      ...cur,
      balanceCop: Math.max(0, cur.balanceCop + deltaCop),
    });
  };

  const handleSetCustomBalance = () => {
    const cleanNum = Number(customFundsInput.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(cleanNum) || cleanNum < 0) return;
    commitState({
      ...stateRef.current,
      balanceCop: Math.min(999_000_000_000, Math.round(cleanNum)),
    });
    setCustomFundsInput('');
    setWalletOpen(false);
    showToast(`💰 Saldo actualizado a ${formatCop(cleanNum)}.`);
  };

  const garageTotalValue = useMemo(
    () => marketState.garage.reduce((acc, v) => acc + v.resaleEstimateCop, 0),
    [marketState.garage]
  );

  const filterSidebarContent = (
    <div className="space-y-4">
      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-rose-100 px-3 py-1.5 text-xs font-black text-rose-800 shadow-[0_2px_0_#18181b] hover:bg-rose-200"
        >
          <X className="h-3.5 w-3.5" />
          Limpiar filtros activos
        </button>
      )}

      {/* Quick Paper & Discount Switches */}
      <div className="space-y-2 rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Filtros rápidos
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-zinc-800">
          <input
            type="checkbox"
            checked={onlyPapersOk}
            onChange={(e) => setOnlyPapersOk(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-900 accent-[#2EC4B6]"
          />
          SOAT y Tecno al día / Exento
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-zinc-800">
          <input
            type="checkbox"
            checked={onlyPriceDrops}
            onChange={(e) => setOnlyPriceDrops(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-900 accent-emerald-500"
          />
          Solo con rebaja de precio
        </label>
      </div>

      {/* Precio COP */}
      <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Precio (COP)
        </p>
        <div className="space-y-1 text-xs">
          {(category === 'motos'
            ? ([
                ['all', 'Todos los precios'],
                ['moto_under12', 'Hasta $ 12 millones'],
                ['moto_12to30', '$ 12M a $ 30 millones'],
                ['moto_30to70', '$ 30M a $ 70 millones'],
                ['moto_70to150', '$ 70M a $ 150 millones'],
                ['moto_over150', 'Más de $ 150 millones'],
              ] as Array<[PriceBand, string]>)
            : ([
                ['all', 'Todos los precios'],
                ['under40', 'Hasta $ 40 millones'],
                ['40to100', '$ 40M a $ 100 millones'],
                ['100to250', '$ 100M a $ 250 millones'],
                ['250to600', '$ 250M a $ 600 millones'],
                ['over600', 'Más de $ 600 millones'],
              ] as Array<[PriceBand, string]>)
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPriceBand(key)}
              className={`block w-full rounded-lg px-2 py-1 text-left font-bold transition ${
                priceBand === key
                  ? 'bg-[#FFE600] text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Moto-specific Cilindraje & Estilo */}
      {category === 'motos' && (
        <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
          <p className="mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
            Cilindraje (cc)
          </p>
          <div className="space-y-1 text-xs">
            {(
              [
                ['all', 'Todos los cilindrajes'],
                ['under160', 'Hasta 160 cc'],
                ['161to350', '161 a 350 cc'],
                ['351to750', '351 a 750 cc'],
                ['over750', 'Más de 750 cc'],
                ['electric', 'Eléctricas'],
              ] as Array<[CcBand, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCcBand(key)}
                className={`block w-full rounded-lg px-2 py-1 text-left font-bold ${
                  ccBand === key ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="mt-3 mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
            Tipo de moto
          </p>
          <div className="max-h-44 space-y-1 overflow-y-auto text-xs">
            <button
              type="button"
              onClick={() => setBikeStyleFilter('all')}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
                bikeStyleFilter === 'all' ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <span>Todos los estilos</span>
            </button>
            {bikeStyleCounts.map(([style, count]) => (
              <button
                key={style}
                type="button"
                onClick={() => setBikeStyleFilter(style)}
                className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
                  bikeStyleFilter === style ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                <span className="truncate">{style}</span>
                <span className="text-[10px] text-zinc-500">({count})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ubicación */}
      <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Ubicación
        </p>
        <div className="max-h-44 space-y-1 overflow-y-auto text-xs">
          <button
            type="button"
            onClick={() => setDeptFilter('all')}
            className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
              deptFilter === 'all' ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <span>Toda Colombia</span>
            <span className="text-[10px] text-zinc-500">({availableListings.length})</span>
          </button>
          {departmentCounts.map(([dept, count]) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
                deptFilter === dept ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <span className="truncate">{dept}</span>
              <span className="text-[10px] text-zinc-500">({count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Marca */}
      <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Marca ({brandCounts.length})
        </p>
        <div className="max-h-52 space-y-1 overflow-y-auto text-xs">
          <button
            type="button"
            onClick={() => setBrandFilter('all')}
            className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
              brandFilter === 'all' ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <span>Todas las marcas</span>
          </button>
          {brandCounts.map(([brand, count]) => (
            <button
              key={brand}
              type="button"
              onClick={() => setBrandFilter(brand)}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1 font-bold ${
                brandFilter === brand ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <span className="truncate">{brand}</span>
              <span className="text-[10px] text-zinc-500">({count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Año & Kilometraje */}
      <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Año
        </p>
        <div className="space-y-1 text-xs">
          {(
            [
              ['all', 'Todos los años'],
              ['2022plus', '2022 – 2026'],
              ['2016to2021', '2016 – 2021'],
              ['2006to2015', '2006 – 2015'],
              ['classic', 'Clásicos (antes de 2006)'],
            ] as Array<[YearBand, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setYearBand(key)}
              className={`block w-full rounded-lg px-2 py-1 text-left font-bold ${
                yearBand === key ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="mt-3 mb-2 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Kilometraje
        </p>
        <div className="space-y-1 text-xs">
          {(category === 'motos'
            ? ([
                ['all', 'Cualquier km'],
                ['zero', '0 km (Nuevas)'],
                ['moto_under15k', 'Hasta 15.000 km'],
                ['moto_15kto40k', '15.000 a 40.000 km'],
                ['moto_over40k', 'Más de 40.000 km'],
              ] as Array<[KmBand, string]>)
            : ([
                ['all', 'Cualquier km'],
                ['zero', '0 km (Nuevos)'],
                ['under50k', 'Hasta 50.000 km'],
                ['50kto100k', '50.000 a 100.000 km'],
                ['over100k', 'Más de 100.000 km'],
              ] as Array<[KmBand, string]>)
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setKmBand(key)}
              className={`block w-full rounded-lg px-2 py-1 text-left font-bold ${
                kmBand === key ? 'bg-[#FFE600] text-zinc-950' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Transmisión, Combustible y Vendedor */}
      <div className="rounded-2xl border-2 border-zinc-900 bg-white p-3 shadow-[0_3px_0_#18181b]">
        <p className="mb-1.5 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Transmisión
        </p>
        <div className="flex flex-wrap gap-1">
          {(['all', 'Automática', 'Mecánica', 'Secuencial'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTransFilter(t)}
              className={`rounded-full border border-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold ${
                transFilter === t ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-800 hover:bg-[#FEF08A]'
              }`}
            >
              {t === 'all' ? 'Todas' : t}
            </button>
          ))}
        </div>

        <p className="mt-3 mb-1.5 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Combustible
        </p>
        <div className="flex flex-wrap gap-1">
          {(['all', 'Gasolina', 'Diésel', 'Híbrido', 'Eléctrico'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFuelFilter(f)}
              className={`rounded-full border border-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold ${
                fuelFilter === f ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-800 hover:bg-[#FEF08A]'
              }`}
            >
              {f === 'all' ? 'Todos' : f}
            </button>
          ))}
        </div>

        <p className="mt-3 mb-1.5 font-comic-display text-xs font-black uppercase tracking-wide text-zinc-900">
          Vendedor
        </p>
        <div className="flex flex-wrap gap-1">
          {(['all', 'Concesionario', 'Particular'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSellerFilter(s)}
              className={`rounded-full border border-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold ${
                sellerFilter === s ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-800 hover:bg-[#FEF08A]'
              }`}
            >
              {s === 'all' ? 'Todos' : s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EDEDED] pb-16 text-zinc-900">
      {/* Classic TuCarro.com.co Yellow Top Navigation fused with BeamNG Cartoon Style */}
      <header className="sticky top-0 z-30 border-b-[3px] border-zinc-900 bg-[#FFE600] shadow-[0_4px_0_#18181b]">
        <div className="mx-auto max-w-[1440px] px-3 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Back + TuCarro Cartoon Logo */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                title="Volver a la galería de BeamNG-Mods"
                className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-black text-zinc-900 shadow-[0_2px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-zinc-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.75} />
                Galería
              </button>

              <button
                type="button"
                onClick={() => setActiveSubView('market')}
                className="flex items-center gap-1.5 focus:outline-none"
              >
                <span className="font-cartoon text-xl tracking-wide text-[#0284C7] drop-shadow-[0_2px_0_#18181b] sm:text-2xl" style={{ WebkitTextStroke: '1.2px #18181b' }}>
                  TuCarro
                </span>
                <span className="rounded-full border-2 border-zinc-900 bg-zinc-950 px-2 py-0.5 text-[10px] font-black tracking-wider text-[#FFE600]">
                  BEAMNG · CO
                </span>
              </button>
            </div>

            {/* Classic Wide Search Bar */}
            <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    if (activeSubView === 'garage') setActiveSubView('market');
                  }}
                  placeholder={
                    category === 'motos'
                      ? 'Buscar motos, marcas, cilindraje, estilo...'
                      : 'Buscar carros, marcas, modelos, ciudades...'
                  }
                  className="w-full rounded-xl border-2 border-zinc-900 bg-white py-2 pr-3 pl-9 text-xs font-bold text-zinc-900 shadow-[0_2px_0_#18181b] placeholder:text-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] sm:text-sm"
                />
              </div>
            </div>

            {/* Wallet, Garage, Favorites & Day Simulator */}
            <div className="order-2 flex flex-wrap items-center gap-1.5 md:order-3">
              {/* Wallet Balance Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setWalletOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-[#2EC4B6] px-3 py-1.5 text-xs font-black text-zinc-950 shadow-[0_2.5px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-[#5EEAD4]"
                >
                  <Wallet className="h-3.5 w-3.5" strokeWidth={2.5} />
                  <span>{formatCop(marketState.balanceCop)}</span>
                </button>

                {walletOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border-[3px] border-zinc-900 bg-white p-3.5 shadow-[0_6px_0_#18181b]">
                    <div className="flex items-center justify-between">
                      <span className="font-comic-display text-sm font-black text-zinc-900">
                        💰 Tu Billetera COP
                      </span>
                      <button
                        type="button"
                        onClick={() => setWalletOpen(false)}
                        className="rounded-full p-1 hover:bg-zinc-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 font-comic-display text-xl font-black text-emerald-700">
                      {formatCop(marketState.balanceCop)}
                    </p>
                    <p className="mt-2 text-[11px] font-bold text-zinc-500">Recarga rápida:</p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAddBalance(50_000_000)}
                        className="rounded-lg border-2 border-zinc-900 bg-[#FEF08A] py-1 text-[11px] font-black hover:bg-[#FDE047]"
                      >
                        +$50M
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddBalance(200_000_000)}
                        className="rounded-lg border-2 border-zinc-900 bg-[#FEF08A] py-1 text-[11px] font-black hover:bg-[#FDE047]"
                      >
                        +$200M
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddBalance(1_000_000_000)}
                        className="rounded-lg border-2 border-zinc-900 bg-[#A78BFA] py-1 text-[11px] font-black text-white hover:bg-[#8B5CF6]"
                      >
                        +$1.000M
                      </button>
                    </div>
                    <div className="mt-2.5 flex gap-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={customFundsInput}
                        onChange={(e) => setCustomFundsInput(e.target.value)}
                        placeholder="Fijar saldo COP..."
                        className="w-full rounded-lg border-2 border-zinc-900 px-2 py-1 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={handleSetCustomBalance}
                        className="rounded-lg border-2 border-zinc-900 bg-zinc-900 px-2.5 py-1 text-xs font-black text-white"
                      >
                        Fijar
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        commitState({ ...stateRef.current, balanceCop: DEFAULT_BALANCE_COP });
                        setWalletOpen(false);
                      }}
                      className="mt-2 w-full rounded-lg border border-zinc-300 py-1 text-[11px] font-bold text-zinc-600 hover:bg-zinc-100"
                    >
                      Restablecer a $ 180.000.000
                    </button>
                  </div>
                )}
              </div>

              {/* Mi Garaje Button */}
              <button
                type="button"
                onClick={() => setActiveSubView(activeSubView === 'garage' ? 'market' : 'garage')}
                className={`inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 px-2.5 py-1.5 text-xs font-black shadow-[0_2.5px_0_#18181b] transition ${
                  activeSubView === 'garage'
                    ? 'bg-zinc-900 text-[#FFE600]'
                    : 'bg-white text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                <Car className="h-3.5 w-3.5" />
                Garaje ({marketState.garage.length})
              </button>

              {/* Favorites Button */}
              <button
                type="button"
                onClick={() => setActiveSubView(activeSubView === 'favorites' ? 'market' : 'favorites')}
                className={`inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 px-2.5 py-1.5 text-xs font-black shadow-[0_2.5px_0_#18181b] transition ${
                  activeSubView === 'favorites'
                    ? 'bg-[#FB7185] text-white'
                    : 'bg-white text-zinc-900 hover:bg-rose-50'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${activeSubView === 'favorites' ? 'fill-current' : ''}`} />
                {marketState.favorites.length}
              </button>
            </div>
          </div>

          {/* Secondary Strip: TuCarro Categories (Carros | Motos) + Live Date + Cloud Status */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-900/15 pt-2 text-[11px] font-extrabold text-zinc-900">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Categorías de TuCarro"
                className="inline-flex items-center gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'cars' && activeSubView === 'market'}
                  onClick={() => handleCategorySwitch('cars')}
                  className={`inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 px-3 py-0.5 text-[11px] font-black transition ${
                    category === 'cars' && activeSubView !== 'garage'
                      ? 'bg-zinc-950 text-[#FFE600] shadow-[0_2px_0_#18181b]'
                      : 'bg-white/90 text-zinc-900 hover:bg-white'
                  }`}
                >
                  <Car className="h-3.5 w-3.5" />
                  Carros y Camionetas
                  <span className="ml-0.5 rounded-full bg-white/20 px-1.5 text-[10px]">
                    {availableCarListings.length}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'motos' && activeSubView === 'market'}
                  onClick={() => handleCategorySwitch('motos')}
                  className={`inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 px-3 py-0.5 text-[11px] font-black transition ${
                    category === 'motos' && activeSubView !== 'garage'
                      ? 'bg-zinc-950 text-[#FFE600] shadow-[0_2px_0_#18181b]'
                      : 'bg-white/90 text-zinc-900 hover:bg-white'
                  }`}
                >
                  <Bike className="h-3.5 w-3.5" />
                  Motos
                  <span className="ml-0.5 rounded-full bg-white/20 px-1.5 text-[10px]">
                    {availableMotoListings.length}
                  </span>
                </button>
              </div>

              <span className="hidden items-center gap-1 text-zinc-800 sm:inline-flex">
                <Store className="h-3.5 w-3.5" />
                Vitrina Colombia · {simDateLabel}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900/30 bg-white/75 px-2 py-0.5 text-[10px] font-bold">
              {cloudStatus === 'offline' ? (
                <CloudOff className="h-3 w-3 text-zinc-500" />
              ) : (
                <Cloud className="h-3 w-3 text-emerald-700" />
              )}
              {cloudStatus === 'synced'
                ? 'Nube sincronizada'
                : cloudStatus === 'saving'
                  ? 'Guardando...'
                  : cloudStatus === 'connecting'
                    ? 'Conectando...'
                    : 'Local'}
            </span>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-[2.5px] border-zinc-900 bg-zinc-950 px-5 py-2.5 text-xs font-black text-[#FFE600] shadow-[0_4px_0_#18181b] sm:text-sm">
          {toastMessage}
        </div>
      )}

      {/* Main Workspace */}
      <div className="mx-auto max-w-[1440px] px-3 pt-5 sm:px-6">
        {activeSubView === 'garage' ? (
          /* MI GARAJE VIEW */
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-[3px] border-zinc-900 bg-white p-4 shadow-[0_5px_0_#18181b] sm:p-5">
              <div>
                <h1 className="font-comic-display text-2xl font-black text-zinc-950">
                  🏁 Mi Garaje ({marketState.garage.length})
                </h1>
                <p className="text-xs font-semibold text-zinc-600 sm:text-sm">
                  Valor estimado de reventa de tu flota:{' '}
                  <span className="font-black text-emerald-700">{formatCop(garageTotalValue)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubView('market')}
                className="rounded-full border-2 border-zinc-900 bg-[#FFE600] px-4 py-2 font-comic-display text-xs font-black text-zinc-950 shadow-[0_3px_0_#18181b] hover:bg-[#FDE047]"
              >
                Seguir explorando TuCarro
              </button>
            </div>

            {marketState.garage.length === 0 ? (
              <div className="rounded-3xl border-[2.5px] border-dashed border-zinc-400 bg-white/80 py-16 text-center">
                <Car className="mx-auto h-10 w-10 text-zinc-400" />
                <p className="mt-2 font-comic-display text-lg font-black text-zinc-800">
                  Aún no has comprado ningún carro
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-500">
                  Explora las publicaciones de hoy y compra el que te guste con tu saldo en COP.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {marketState.garage.map((v) => (
                  <article
                    key={v.listingId}
                    className="flex flex-col overflow-hidden rounded-2xl border-[2.5px] border-zinc-900 bg-white shadow-[0_4px_0_#18181b]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-zinc-900 bg-zinc-200">
                      {v.photo && (
                        <img
                          src={v.photo}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 left-2 rounded-full border border-zinc-900 bg-emerald-300 px-2.5 py-0.5 text-[10px] font-black text-zinc-950">
                        Comprado el {v.purchasedAt}
                      </span>
                      <span className="absolute top-2 right-2 rounded-full border border-zinc-900 bg-white/95 px-2 py-0.5 text-[10px] font-black text-zinc-950">
                        {v.vehicleType === 'moto' ? '🏍️ Moto' : '🚗 Auto'}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                      <h3 className="font-comic-display text-base font-black text-zinc-950">
                        <span>{v.title}</span>
                        {v.customTag && (
                          <span className="ml-1 font-sans text-[11px] font-medium text-zinc-400">
                            ({v.customTag})
                          </span>
                        )}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-zinc-600">
                        {v.year} · {v.mileageKm.toLocaleString('es-CO')} km · {v.color} ·{' '}
                        {v.plateLabel ?? `Placa *${v.plateDigit}`}
                      </p>
                      <p className="mt-2 text-xs text-zinc-700">
                        <span className="font-black">Pagaste:</span> {formatCop(v.paidCop)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-600">
                        SOAT: {v.soatLabel} · Tecno: {v.tecnoLabel}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-600">{v.tireCondition}</p>
                      <p className="mt-1.5 truncate font-mono text-[10px] text-zinc-500">
                        {v.gameSource === 'GP Bikes' ? 'GP Bikes: ' : 'BeamNG: '}
                        {v.carZipName}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSellGarageVehicle(v)}
                        className="mt-3 w-full rounded-xl border-2 border-zinc-900 bg-[#FFBE0B] px-3 py-2 text-xs font-black text-zinc-950 shadow-[0_2.5px_0_#18181b] transition hover:bg-[#FDE047]"
                      >
                        Vender al mercado (+{formatCop(v.resaleEstimateCop)})
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* TUCARRO.COM.CO LISTINGS + FACETED SIDEBAR */
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
            {/* Desktop Left Filter Sidebar */}
            <aside aria-label="Filtros de vehículos" className="hidden lg:block">
              {filterSidebarContent}
            </aside>

            {/* Right Results Column */}
            <div>
              {/* Results Header & Sorting Bar */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-zinc-900 bg-white px-4 py-2.5 shadow-[0_3px_0_#18181b]">
                <div>
                  <p className="text-[11px] font-bold text-zinc-500">
                    {activeSubView === 'favorites'
                      ? 'Vehículos > Tus Favoritos'
                      : category === 'motos'
                        ? 'Motos > Colombia'
                        : 'Carros y Camionetas > Colombia'}
                  </p>
                  <h1 className="font-comic-display text-base font-black text-zinc-950 sm:text-lg">
                    {filteredListings.length}{' '}
                    {category === 'motos' && activeSubView !== 'favorites'
                      ? filteredListings.length === 1
                        ? 'moto disponible'
                        : 'motos disponibles'
                      : filteredListings.length === 1
                        ? 'vehículo disponible'
                        : 'vehículos disponibles'}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Mobile Filters Trigger */}
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-[#FFE600] px-3 py-1.5 text-xs font-black text-zinc-950 lg:hidden"
                  >
                    <Filter className="h-3.5 w-3.5" />
                    Filtros
                  </button>

                  <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-700">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Ordenar:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortMode)}
                      className="rounded-xl border-2 border-zinc-900 bg-zinc-50 px-2.5 py-1 text-xs font-black text-zinc-900 focus:outline-none"
                    >
                      <option value="relevant">Más relevantes</option>
                      <option value="price_asc">Menor precio</option>
                      <option value="price_desc">Mayor precio</option>
                      <option value="km_asc">Menor kilometraje</option>
                      <option value="newest">Más recientes</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Cards Grid */}
              {filteredListings.length === 0 ? (
                <div className="rounded-3xl border-[2.5px] border-dashed border-zinc-400 bg-white/85 px-6 py-16 text-center">
                  <p className="font-comic-display text-lg font-black text-zinc-900">
                    No hay vehículos con esos filtros hoy
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-500">
                    Prueba limpiando algún filtro para ver todos los vehículos disponibles hoy.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-4 rounded-full border-2 border-zinc-900 bg-[#FFE600] px-4 py-1.5 text-xs font-black text-zinc-950 shadow-[0_2px_0_#18181b]"
                    >
                      Ver todos los autos de hoy
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredListings.map((listing) => (
                    <TuCarroCard
                      key={listing.id}
                      listing={listing}
                      isFavorite={favoriteSet.has(listing.id)}
                      onToggleFavorite={() => handleToggleFavorite(listing.id)}
                      onOpen={() => setSelectedListingId(listing.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileFiltersOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-zinc-950/60 backdrop-blur-xs lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-80 max-w-[90vw] overflow-y-auto border-l-[3px] border-zinc-900 bg-[#EDEDED] p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-comic-display text-base font-black text-zinc-950">
                Filtros TuCarro
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full border-2 border-zinc-900 bg-white p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}

      {/* Listing Detail Modal */}
      {selectedListing && (
        <TuCarroListingModal
          key={selectedListing.id}
          listing={selectedListing}
          balanceCop={marketState.balanceCop}
          isFavorite={favoriteSet.has(selectedListing.id)}
          isPurchased={purchasedSet.has(selectedListing.id)}
          onToggleFavorite={() => handleToggleFavorite(selectedListing.id)}
          onBuy={() => handleBuyListing(selectedListing)}
          onOpenWallet={() => {
            setSelectedListingId(null);
            setWalletOpen(true);
          }}
          onClose={() => setSelectedListingId(null)}
        />
      )}
    </div>
  );
}
