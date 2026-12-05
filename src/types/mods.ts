export type ModSource = 'mods' | 'repo' | 'vanilla';

export type MotoGameSource = 'GP Bikes' | 'BeamNG.drive';

export type BikeStyle =
  | 'Urbana / Calle'
  | 'Naked'
  | 'Deportiva'
  | 'Superbike'
  | 'Enduro / Cross'
  | 'Adventure / Touring'
  | 'Scooter'
  | 'Clásica'
  | 'Pista / GP'
  | 'Eléctrica';

export type PinAspectRatio = 'tall' | 'medium' | 'wide' | 'square';

export interface MotoModItem {
  id: string;
  sourceName: string;
  game: MotoGameSource;
  displayName: string;
  customTag?: string;
  brand: string;
  cc: number;
  bikeStyle: BikeStyle;
  yearRange: [number, number];
  realImageUrl: string;
  galleryUrls?: string[];
  gamePreviewUrl?: string;
  aspectRatio: PinAspectRatio;
  aspectWidth: number;
  aspectHeight: number;
}

export interface MotosCatalog {
  generatedAt: string;
  stats: {
    totalMotos: number;
    gpBikesMotos: number;
    beamngMotos: number;
    withCustomTag: number;
  };
  motos: MotoModItem[];
}

export interface CarModItem {
  id: string;
  zipName: string;
  source: ModSource;
  displayName: string;
  brand: string;
  realCarQuery: string;
  realImageUrl: string;
  galleryUrls?: string[];
  yearRange?: [number, number];
  gamePreviewUrl?: string;
  category: 'auto' | 'camion';
  aspectRatio: PinAspectRatio;
  aspectWidth: number;
  aspectHeight: number;
}

export interface MapModItem {
  id: string;
  zipName: string;
  source: ModSource;
  internalId: string;
  displayName: string;
  description: string;
  isRealWorld: boolean;
  realLocationName?: string;
  realImageUrl?: string;
  gameImageUrl: string;
  aspectRatio: PinAspectRatio;
  aspectWidth: number;
  aspectHeight: number;
}

export interface ModsCatalog {
  generatedAt: string;
  stats: {
    totalCars: number;
    totalMaps: number;
    realWorldMaps: number;
    fictionalMaps: number;
  };
  cars: CarModItem[];
  maps: MapModItem[];
}
