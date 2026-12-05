import rawCatalog from './modsCatalog.json';
import rawMotosCatalog from './motosCatalog.json';
import type { ModsCatalog, MotosCatalog } from '@/types/mods';

/**
 * Strongly typed catalog of locally installed BeamNG.drive car and map mods.
 */
export const modsCatalog = rawCatalog as ModsCatalog;

/**
 * Strongly typed catalog of locally installed GP Bikes and BeamNG.drive motorcycles.
 */
export const motosCatalog = rawMotosCatalog as MotosCatalog;
