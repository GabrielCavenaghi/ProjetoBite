import { CHARACTER_MOCK, type CharacterMock } from '../mocks/characterMock';
import {
  DEFAULT_EXTRAS,
  STORAGE_KEY,
  type StoredCharacter,
} from '../types/sheet';

export function formatNex(value: number): string {
  return `${String(value).replace('.', ',')}%`;
}

export function parseIntOrZero(raw: string): number {
  if (raw.trim() === '') return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getAttrValue(
  attrs: CharacterMock['attributes'],
  attr: string
): number {
  switch (attr) {
    case 'FOR':
      return attrs.forca;
    case 'AGI':
      return attrs.agilidade;
    case 'VIG':
      return attrs.vigor;
    case 'INT':
      return attrs.intelecto;
    case 'PRE':
      return attrs.presenca;
    default:
      return 0;
  }
}

export function loadInitialCharacters(): StoredCharacter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as StoredCharacter[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignora erro de storage e cai no mock inicial
  }
  return [
    { id: 'marcos-mock', sheet: CHARACTER_MOCK, armagedom: DEFAULT_EXTRAS },
  ];
}

export function saveCharacters(records: StoredCharacter[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignora falha de quota em modo privado
  }
}

export function readStoredLocalCharacters(): StoredCharacter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as StoredCharacter[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}