import { MasonryGrid } from '@/components/MasonryGrid';
import { MotoPinCard } from '@/components/MotoPinCard';
import type { MotoModItem } from '@/types/mods';

interface MotosMasonryGalleryProps {
  motos: MotoModItem[];
  searchQuery: string;
}

export function MotosMasonryGallery({ motos, searchQuery }: MotosMasonryGalleryProps) {
  if (motos.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border-2 border-dashed border-zinc-300 bg-white/80 px-6 py-12 text-center">
        <p className="font-comic-display text-lg font-bold text-zinc-800">
          No encontramos motos para &ldquo;{searchQuery}&rdquo;
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          Prueba con otra marca, modelo, cilindraje o estilo (ej. Honda, Yamaha, ROCAM, MotoGP).
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Galería de motos reales">
      <MasonryGrid
        items={motos}
        renderItem={(moto, index) => <MotoPinCard moto={moto} index={index} />}
      />
    </section>
  );
}
