import { useState } from 'react';
import {
  BadgeCheck,
  Bike,
  Calendar,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Palette,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import { formatCop, type LegalStatus, type MarketListing } from '@/lib/tucarroMarket';

interface TuCarroListingModalProps {
  listing: MarketListing;
  balanceCop: number;
  isFavorite: boolean;
  isPurchased: boolean;
  onToggleFavorite: () => void;
  onBuy: () => void;
  onOpenWallet: () => void;
  onClose: () => void;
}

function legalBadgeClass(status: LegalStatus): string {
  if (status === 'vigente') return 'bg-emerald-200 text-emerald-950 border-zinc-900';
  if (status === 'exento') return 'bg-teal-200 text-teal-950 border-zinc-900';
  if (status === 'por_vencer') return 'bg-amber-200 text-amber-950 border-zinc-900';
  return 'bg-rose-200 text-rose-950 border-zinc-900';
}

export function TuCarroListingModal({
  listing,
  balanceCop,
  isFavorite,
  isPurchased,
  onToggleFavorite,
  onBuy,
  onOpenWallet,
  onClose,
}: TuCarroListingModalProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showGameView, setShowGameView] = useState(false);

  const photos = listing.photos.length > 0 ? listing.photos : [listing.gamePreviewUrl ?? ''];
  const currentPhoto = showGameView && listing.gamePreviewUrl ? listing.gamePreviewUrl : photos[photoIndex % photos.length];

  const isMoto = listing.vehicleType === 'moto';
  const canAfford = balanceCop >= listing.priceCop;
  const missingCop = Math.max(0, listing.priceCop - balanceCop);
  const discountPct = listing.previousPriceCop
    ? Math.round(((listing.previousPriceCop - listing.priceCop) / listing.previousPriceCop) * 100)
    : 0;

  const tireBarColor =
    listing.tirePercent >= 75
      ? 'bg-emerald-400'
      : listing.tirePercent >= 50
        ? 'bg-amber-400'
        : 'bg-rose-400';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-2.5 backdrop-blur-xs sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border-[3px] border-zinc-900 bg-[#FFFDF7] shadow-[0_10px_0_#18181b]"
      >
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-[3px] border-zinc-900 bg-[#FFE600] px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs font-black text-zinc-950">
            <span className="rounded-full border-2 border-zinc-900 bg-white px-2.5 py-0.5 uppercase">
              {listing.isNewCar ? '0 km' : 'Usado'}
            </span>
            <span className="truncate">{listing.publishedLabel}</span>
            <span className="hidden text-zinc-700 sm:inline">·</span>
            <span className="hidden truncate sm:inline">{listing.locationLabel}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar publicación"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-zinc-900 bg-white text-zinc-900 shadow-[0_2px_0_#18181b] transition hover:bg-rose-100"
          >
            <X className="h-4 w-4" strokeWidth={2.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 p-4 lg:grid-cols-12 lg:p-6">
          {/* Left column: Carousel + Physical Condition + Description */}
          <div className="space-y-4 lg:col-span-7">
            {/* Main Photo Stage */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-[3px] border-zinc-900 bg-zinc-900 shadow-[0_4px_0_#18181b]">
              {currentPhoto && (
                <img
                  src={currentPhoto}
                  alt={listing.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}

              {/* Photo counter & BeamNG preview switch */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                {!showGameView && (
                  <span className="rounded-full border-2 border-zinc-900 bg-zinc-950/85 px-2.5 py-0.5 text-[11px] font-black text-white">
                    {(photoIndex % photos.length) + 1} / {photos.length}
                  </span>
                )}
                {listing.tier === 'exotico' && (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-[#FB7185] px-2.5 py-0.5 text-[11px] font-black text-white">
                    <Sparkles className="h-3 w-3" />
                    Exótico / Colección
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="rounded-full border-2 border-zinc-900 bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-zinc-950">
                    -{discountPct}% ¡Bajó de precio!
                  </span>
                )}
              </div>

              {listing.gamePreviewUrl && (
                <button
                  type="button"
                  onClick={() => setShowGameView((v) => !v)}
                  className={`absolute top-3 right-3 rounded-full border-2 border-zinc-900 px-3 py-1 text-[11px] font-black shadow-[0_2px_0_#18181b] transition ${
                    showGameView
                      ? 'bg-[#2EC4B6] text-zinc-950'
                      : 'bg-white/95 text-zinc-900 hover:bg-[#FEF08A]'
                  }`}
                >
                  {showGameView ? '📷 Ver fotos reales' : '🎮 Vista BeamNG'}
                </button>
              )}

              {!showGameView && photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)}
                    aria-label="Foto anterior"
                    className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-zinc-900 bg-white/95 text-zinc-900 shadow-[0_2px_0_#18181b] transition hover:bg-[#FFE600]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                    aria-label="Foto siguiente"
                    className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-zinc-900 bg-white/95 text-zinc-900 shadow-[0_2px_0_#18181b] transition hover:bg-[#FFE600]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {photos.map((url, idx) => (
                  <button
                    key={`${listing.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => {
                      setShowGameView(false);
                      setPhotoIndex(idx);
                    }}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      !showGameView && photoIndex === idx
                        ? 'border-zinc-900 ring-2 ring-[#FFE600]'
                        : 'border-zinc-300 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Physical & Mechanical Condition Card */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <h3 className="mb-3 flex items-center gap-2 font-comic-display text-base font-black text-zinc-900">
                <Wrench className="h-4 w-4 text-[#0284C7]" />
                Estado físico, llantas y peritaje
              </h3>

              {/* Tires bar */}
              <div className="mb-3 rounded-xl border-2 border-zinc-200 bg-zinc-50 p-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-zinc-900">
                  <span>Estado de llantas</span>
                  <span>{listing.tirePercent}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-zinc-900 bg-zinc-200">
                  <div
                    className={`h-full ${tireBarColor}`}
                    style={{ width: `${listing.tirePercent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs font-medium text-zinc-700">{listing.tireCondition}</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div className="rounded-xl border-2 border-zinc-200 bg-zinc-50 p-2.5">
                  <p className="font-black text-zinc-900">
                    {isMoto ? 'Carenaje, pintura y chasis' : 'Pintura y carrocería'}
                  </p>
                  <p className="mt-0.5 text-zinc-700">{listing.paintCondition}</p>
                </div>
                <div className="rounded-xl border-2 border-zinc-200 bg-zinc-50 p-2.5">
                  <p className="font-black text-zinc-900">
                    {isMoto ? 'Kit de arrastre / Transmisión final' : 'Interior y tapicería'}
                  </p>
                  <p className="mt-0.5 text-zinc-700">{listing.interiorCondition}</p>
                </div>
                <div className="rounded-xl border-2 border-zinc-200 bg-zinc-50 p-2.5">
                  <p className="font-black text-zinc-900">Dueños y asegurabilidad</p>
                  <p className="mt-0.5 text-zinc-700">
                    {listing.ownersLabel} · {listing.insurableLabel}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-zinc-200 bg-zinc-50 p-2.5">
                  <p className="font-black text-zinc-900">Peritaje / Mantenimiento</p>
                  <p className="mt-0.5 text-zinc-700">{listing.inspectionNote}</p>
                </div>
              </div>

              {/* Extras */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {listing.extras.map((extra) => (
                  <span
                    key={extra}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-zinc-900"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                    {extra}
                  </span>
                ))}
              </div>
            </div>

            {/* Seller Description */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <h3 className="mb-1.5 font-comic-display text-base font-black text-zinc-900">
                Descripción del vendedor
              </h3>
              <p className="text-sm leading-relaxed text-zinc-700">{listing.description}</p>
            </div>
          </div>

          {/* Right column: Price, Buy Box, Legal Docs Colombia, Specs & Seller */}
          <div className="space-y-4 lg:col-span-5">
            {/* Title & Price Card */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-comic-display text-xl font-black leading-tight text-zinc-950">
                  <span>{listing.title}</span>
                  {listing.customTag && (
                    <span className="ml-1.5 font-sans text-xs font-medium text-zinc-400">
                      ({listing.customTag})
                    </span>
                  )}
                </h2>
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-zinc-900 transition ${
                    isFavorite ? 'bg-[#FB7185] text-white' : 'bg-zinc-50 text-zinc-700 hover:bg-rose-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="mt-3">
                {listing.previousPriceCop && (
                  <p className="text-xs font-bold text-zinc-400 line-through">
                    {formatCop(listing.previousPriceCop)}
                  </p>
                )}
                <p className="font-comic-display text-3xl font-black tracking-tight text-zinc-950">
                  {formatCop(listing.priceCop)}
                  <span className="ml-1.5 text-xs font-extrabold text-zinc-500">COP</span>
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-black text-sky-950">
                    <Tag className="h-3 w-3" />
                    {listing.priceTagNote}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800">
                    {listing.plateLabel ?? `Placa terminada en ${listing.plateDigit} · ${listing.plateCity}`}
                  </span>
                </div>
              </div>

              {/* Buy Action & Wallet Balance */}
              <div className="mt-4 rounded-xl border-2 border-zinc-900 bg-[#FEF9C3] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-zinc-900">
                  <span>Tu saldo disponible:</span>
                  <button
                    type="button"
                    onClick={onOpenWallet}
                    className="underline decoration-2 hover:text-sky-700"
                  >
                    {formatCop(balanceCop)}
                  </button>
                </div>

                {isPurchased ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-4 py-2.5 font-comic-display text-sm font-black text-zinc-950">
                    <CheckCircle2 className="h-4 w-4" />
                    ¡Ya está en Mi Garaje!
                  </div>
                ) : canAfford ? (
                  <button
                    type="button"
                    onClick={onBuy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-zinc-900 bg-[#2EC4B6] px-4 py-2.5 font-comic-display text-sm font-black text-zinc-950 shadow-[0_3px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-[#5EEAD4] active:translate-y-0"
                  >
                    <ShoppingBag className="h-4 w-4" strokeWidth={2.5} />
                    {isMoto ? 'Comprar moto ahora' : 'Comprar vehículo ahora'}
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border-2 border-zinc-400 bg-zinc-200 px-4 py-2 text-xs font-extrabold text-zinc-500"
                    >
                      Saldo insuficiente (faltan {formatCop(missingCop)})
                    </button>
                    <button
                      type="button"
                      onClick={onOpenWallet}
                      className="w-full rounded-xl border-2 border-zinc-900 bg-[#FFBE0B] px-3 py-1.5 text-xs font-black text-zinc-950 shadow-[0_2px_0_#18181b] hover:bg-[#FDE047]"
                    >
                      💰 Ajustar / recargar saldo COP
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Colombia Legal Status Card (SOAT + Tecno + Traspaso) */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <h3 className="mb-2.5 flex items-center gap-2 font-comic-display text-sm font-black text-zinc-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Documentación legal (Colombia)
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-zinc-600">SOAT</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-black ${legalBadgeClass(listing.soat.status)}`}
                  >
                    {listing.soat.status === 'vencido' && <CircleAlert className="h-3 w-3" />}
                    {listing.soat.label}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-zinc-600">Técnico-Mecánica</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-black ${legalBadgeClass(listing.tecno.status)}`}
                  >
                    {listing.tecno.status === 'vencido' && <CircleAlert className="h-3 w-3" />}
                    {listing.tecno.label}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200 pt-2">
                  <span className="font-bold text-zinc-600">Traspaso</span>
                  <span className="text-right font-bold text-zinc-900">{listing.transferStatus}</span>
                </div>
              </div>
            </div>

            {/* Technical Specs Grid */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <h3 className="mb-2.5 font-comic-display text-sm font-black text-zinc-900">
                Características principales
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  <Calendar className="h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">Año</p>
                    <p className="font-black text-zinc-900">{listing.year}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  <Gauge className="h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">Kilometraje</p>
                    <p className="font-black text-zinc-900">
                      {listing.isNewCar ? '0 km' : `${listing.mileageKm.toLocaleString('es-CO')} km`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  <Settings2 className="h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">Transmisión</p>
                    <p className="font-black text-zinc-900">{listing.transmission}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  <Fuel className="h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">Combustible</p>
                    <p className="font-black text-zinc-900">{listing.fuel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  {isMoto ? (
                    <Bike className="h-4 w-4 text-zinc-500" />
                  ) : (
                    <Car className="h-4 w-4 text-zinc-500" />
                  )}
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">
                      {isMoto ? 'Cilindraje / Tipo' : 'Tracción'}
                    </p>
                    <p className="font-black text-zinc-900">
                      {isMoto
                        ? `${listing.cc && listing.cc > 0 ? `${listing.cc} cc` : 'Eléctrica'} · ${listing.bikeStyle ?? 'Moto'}`
                        : `${listing.drivetrain} · ${listing.doors}p`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2">
                  <Palette className="h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[10px] font-bold text-zinc-500">Color</p>
                    <p className="font-black text-zinc-900">{listing.color}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller & BeamNG Mod Info */}
            <div className="rounded-2xl border-[2.5px] border-zinc-900 bg-white p-4 shadow-[0_4px_0_#18181b]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1 text-xs font-black text-zinc-900">
                    {listing.sellerType === 'Concesionario' && (
                      <BadgeCheck className="h-4 w-4 text-sky-600" />
                    )}
                    {listing.sellerName}
                  </p>
                  <p className="text-[11px] font-semibold text-zinc-500">{listing.sellerRating}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-700">
                  <MapPin className="h-3 w-3 text-rose-500" />
                  {listing.city}
                </span>
              </div>
              <div className="mt-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-[11px]">
                <span className="font-black text-zinc-700">
                  {listing.gameSource === 'GP Bikes' ? 'GP Bikes: ' : 'BeamNG: '}
                </span>
                <span className="font-mono text-zinc-600">{listing.carZipName}</span>
                {listing.carSource === 'vanilla' && (
                  <span className="ml-1.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-black text-zinc-900">
                    Auto Base
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
