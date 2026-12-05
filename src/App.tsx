import { lazy, Suspense, useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import { CartoonHeader, type GallerySection } from '@/components/CartoonHeader';
import { CarsMasonryGallery } from '@/components/CarsMasonryGallery';
import { MapsMasonryGallery } from '@/components/MapsMasonryGallery';
import { MotosMasonryGallery } from '@/components/MotosMasonryGallery';
import { modsCatalog, motosCatalog } from '@/data/catalog';

const TuCarroMarketplace = lazy(() =>
  import('@/components/TuCarroMarketplace').then((m) => ({ default: m.TuCarroMarketplace }))
);

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export default function App() {
  const [activeTab, setActiveTab] = useState<GallerySection>('cars');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTuCarroOpen, setIsTuCarroOpen] = useState(false);

  const normalizedQuery = normalizeText(searchQuery);

  const filteredCars = useMemo(() => {
    if (!normalizedQuery) return modsCatalog.cars;
    return modsCatalog.cars.filter(
      (car) =>
        car.displayName.toLowerCase().includes(normalizedQuery) ||
        car.brand.toLowerCase().includes(normalizedQuery) ||
        car.realCarQuery.toLowerCase().includes(normalizedQuery) ||
        car.zipName.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredMotos = useMemo(() => {
    if (!normalizedQuery) return motosCatalog.motos;
    return motosCatalog.motos.filter(
      (moto) =>
        moto.displayName.toLowerCase().includes(normalizedQuery) ||
        (moto.customTag?.toLowerCase().includes(normalizedQuery) ?? false) ||
        moto.brand.toLowerCase().includes(normalizedQuery) ||
        moto.bikeStyle.toLowerCase().includes(normalizedQuery) ||
        moto.game.toLowerCase().includes(normalizedQuery) ||
        moto.sourceName.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredMaps = useMemo(() => {
    if (!normalizedQuery) return modsCatalog.maps;
    return modsCatalog.maps.filter(
      (map) =>
        map.displayName.toLowerCase().includes(normalizedQuery) ||
        map.internalId.toLowerCase().includes(normalizedQuery) ||
        (map.realLocationName?.toLowerCase().includes(normalizedQuery) ?? false) ||
        map.zipName.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  if (isTuCarroOpen) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#FFE600]">
            <div className="rounded-2xl border-[3px] border-zinc-900 bg-white px-6 py-4 font-comic-display text-base font-black text-zinc-950 shadow-[0_5px_0_#18181b]">
              Cargando TuCarro BeamNG...
            </div>
          </div>
        }
      >
        <TuCarroMarketplace
          cars={modsCatalog.cars}
          motos={motosCatalog.motos}
          onClose={() => setIsTuCarroOpen(false)}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-zinc-900">
      <CartoonHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalCars={modsCatalog.stats.totalCars}
        totalMotos={motosCatalog.stats.totalMotos}
        totalMaps={modsCatalog.stats.totalMaps}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="mx-auto max-w-[1680px] px-3 pb-14 sm:px-6 lg:px-8">
        <div
          id="panel-cars"
          role="tabpanel"
          aria-labelledby="tab-cars"
          aria-hidden={activeTab !== 'cars'}
          className={`cached-view ${activeTab === 'cars' ? 'is-active' : ''}`}
        >
          <CarsMasonryGallery cars={filteredCars} searchQuery={searchQuery} />
        </div>

        <div
          id="panel-motos"
          role="tabpanel"
          aria-labelledby="tab-motos"
          aria-hidden={activeTab !== 'motos'}
          className={`cached-view ${activeTab === 'motos' ? 'is-active' : ''}`}
        >
          <MotosMasonryGallery motos={filteredMotos} searchQuery={searchQuery} />
        </div>

        <div
          id="panel-maps"
          role="tabpanel"
          aria-labelledby="tab-maps"
          aria-hidden={activeTab !== 'maps'}
          className={`cached-view ${activeTab === 'maps' ? 'is-active' : ''}`}
        >
          <MapsMasonryGallery
            allMaps={modsCatalog.maps}
            maps={filteredMaps}
            searchQuery={searchQuery}
            isActiveSection={activeTab === 'maps'}
          />
        </div>
      </main>

      {/* Discreet hidden corner trigger for testing TuCarro Marketplace */}
      <button
        type="button"
        onClick={() => setIsTuCarroOpen(true)}
        aria-label="Abrir mercado simulado TuCarro"
        title="TuCarro BeamNG (Beta)"
        className="group fixed right-3 bottom-3 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400/50 bg-white/70 text-zinc-500 opacity-30 shadow-xs backdrop-blur-xs transition-all duration-200 hover:w-auto hover:gap-1.5 hover:border-zinc-900 hover:bg-[#FFE600] hover:px-3 hover:text-zinc-950 hover:opacity-100 hover:shadow-[0_3px_0_#18181b] focus:opacity-100"
      >
        <Tag className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
        <span className="hidden text-[11px] font-black group-hover:inline">TuCarro</span>
      </button>
    </div>
  );
}
