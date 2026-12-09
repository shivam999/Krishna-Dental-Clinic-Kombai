import type { ThemeMode } from '../context/ThemeContext';
import type { Skin } from './types';

const cache: Partial<Record<ThemeMode, Skin>> = {};
const pending: Partial<Record<ThemeMode, Promise<Skin>>> = {};

export function getCachedSkin(mode: ThemeMode): Skin | null {
  return cache[mode] ?? null;
}

/** Loads (and caches) the presentation layer for a theme. Only the active skin is downloaded. */
export function loadSkin(mode: ThemeMode): Promise<Skin> {
  const hit = cache[mode];
  if (hit) return Promise.resolve(hit);
  const inFlight = pending[mode];
  if (inFlight) return inFlight;

  const request: Promise<Skin> = (
    mode === 'dark' ? import('./dark').then((m) => m.default) : import('./light').then((m) => m.default)
  )
    .then((skin) => {
      cache[mode] = skin;
      return skin;
    })
    .finally(() => {
      delete pending[mode];
    });
  pending[mode] = request;
  return request;
}
