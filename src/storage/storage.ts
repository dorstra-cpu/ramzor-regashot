import { SEED_EMOTIONS, SEED_TECHNIQUES } from '../data/seed';
import type { Emotion, Technique, Visit } from '../types';

// All data stays on this device, in localStorage. Nothing is sent anywhere.
export const KEYS = {
  version: 'ramzor.version',
  emotions: 'ramzor.emotions',
  techniques: 'ramzor.techniques',
  visits: 'ramzor.visits',
  hidden: 'ramzor.hidden', // built-in items the user removed (can be restored)
} as const;

export const DATA_VERSION = 1;

// If localStorage is blocked (private mode, sandboxed frame) the app still
// works for the session, using this in-memory fallback.
const memory = new Map<string, string>();

function getRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function setRaw(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch { /* quota or blocked: memory fallback keeps the session working */ }
}

function readJson<T>(key: string, fallback: T): T {
  const raw = getRaw(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  setRaw(key, JSON.stringify(value));
}

// Built-in items always come from the seed file (so text fixes in the code
// reach existing users); items the user added are kept beside them.
function mergeWithSeed<T extends { id: string; builtIn: boolean }>(seed: T[], stored: T[]): T[] {
  const userItems = stored.filter((x) => !x.builtIn && !seed.some((s) => s.id === x.id));
  return [...seed, ...userItems];
}

export interface Hidden {
  emotions: string[];
  techniques: string[];
}

export interface StoredData {
  emotions: Emotion[];
  techniques: Technique[];
  visits: Visit[];
  hidden: Hidden;
}

export function loadAll(): StoredData {
  const version = Number(getRaw(KEYS.version) ?? 0);

  if (!version) {
    // First run: copy the built-in content to local storage.
    writeJson(KEYS.emotions, SEED_EMOTIONS);
    writeJson(KEYS.techniques, SEED_TECHNIQUES);
    if (!getRaw(KEYS.visits)) writeJson(KEYS.visits, []);
    setRaw(KEYS.version, String(DATA_VERSION));
  }
  // Future migrations go here: if (version < 2) { ... }

  const emotions = mergeWithSeed(SEED_EMOTIONS, readJson<Emotion[]>(KEYS.emotions, []));
  const techniques = mergeWithSeed(SEED_TECHNIQUES, readJson<Technique[]>(KEYS.techniques, []));
  const visits = readJson<Visit[]>(KEYS.visits, []);
  const h = readJson<Partial<Hidden>>(KEYS.hidden, {});
  const hidden: Hidden = {
    emotions: Array.isArray(h.emotions) ? h.emotions : [],
    techniques: Array.isArray(h.techniques) ? h.techniques : [],
  };
  return { emotions, techniques, visits: Array.isArray(visits) ? visits : [], hidden };
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
