import { useState } from 'react';
import { Bike } from 'lucide-react';
import type { MotoModItem } from '@/types/mods';

interface MotoPinCardProps {
  moto: MotoModItem;
  index: number;
}

export function MotoPinCard({ moto, index }: MotoPinCardProps) {
  const [fallbackIdx, setFallbackIdx] = useState(0);

  const isLcpCandidate = index < 2;
  const isBelowFold = index >= 12;

  const candidates = [
    moto.realImageUrl,
    ...(moto.galleryUrls ?? []).filter((u) => u && u !== moto.realImageUrl),
    ...(moto.gamePreviewUrl ? [moto.gamePreviewUrl] : []),
  ].filter(Boolean);

  const activeSrc = fallbackIdx < candidates.length ? candidates[fallbackIdx] : null;

  const handleImageError = () => {
    setFallbackIdx((prev) => prev + 1);
  };

  const displayYear = moto.yearRange[1];

  return (
    <article
      tabIndex={0}
      aria-label={`${moto.displayName} ${displayYear}${moto.customTag ? ` (${moto.customTag})` : ''}`}
      className="group relative overflow-hidden rounded-2xl bg-zinc-200/80 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
    >
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: `${moto.aspectWidth} / ${moto.aspectHeight}` }}
      >
        {activeSrc ? (
          <img
            src={activeSrc}
            alt={`${moto.displayName} ${displayYear}${moto.customTag ? ` (${moto.customTag})` : ''} — foto real`}
            referrerPolicy="no-referrer"
            loading={isBelowFold ? 'lazy' : undefined}
            fetchPriority={isLcpCandidate ? 'high' : undefined}
            decoding={isLcpCandidate ? 'sync' : 'async'}
            onError={handleImageError}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-100 p-4 text-center text-zinc-500">
            <Bike className="h-8 w-8 text-zinc-400" aria-hidden="true" />
            <span className="text-xs font-semibold text-zinc-700">
              {moto.displayName} {displayYear}
            </span>
          </div>
        )}

        {/* Subtle Pinterest-style hover/focus caption overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/50 to-transparent px-3.5 pt-10 pb-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100 group-focus-within:opacity-100">
          <div className="flex items-start justify-between gap-2">
            <p className="line-clamp-2 text-sm font-bold leading-snug text-white drop-shadow-sm">
              <span>
                {moto.displayName} {displayYear}
              </span>
              {moto.customTag && (
                <span className="ml-1.5 text-[11px] font-medium text-zinc-300/75">
                  ({moto.customTag})
                </span>
              )}
            </p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                moto.game === 'BeamNG.drive'
                  ? 'bg-sky-400/95 text-zinc-950'
                  : 'bg-rose-400/95 text-zinc-950'
              }`}
            >
              {moto.game === 'BeamNG.drive' ? 'BeamNG' : 'GP Bikes'}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-medium text-zinc-300/90">
            {moto.bikeStyle} · {moto.cc > 0 ? `${moto.cc} cc` : 'Eléctrica'}
          </p>
        </div>
      </div>
    </article>
  );
}
