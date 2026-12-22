import type { AttributeKey } from '../components/AttributeWheel';
import type { CharacterMock } from '../mocks/characterMock';
import type { DiceRollResult } from '../utils/dice';

export const STORAGE_KEY = 'armagedom_characters_v1';

export const NEX_OPTIONS: number[] = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50,
  55, 60, 65, 70, 75, 80, 85, 90, 95,
  99,
  99.1, 99.2, 99.3, 99.4, 99.5, 99.6, 99.7, 99.8, 99.9,
  99.99,
];

export const GRAU_OPTIONS = [
  '4',
  '3',
  '2',
  '1',
  '1+',
  'Semi Especial',
  'Especial',
  'Ultra Especial',
];

export const ATTR_KEYS: {
  key: AttributeKey;
  label: CharacterMock['skills'][number]['attr'];
}[] = [
  { key: 'forca', label: 'FOR' },
  { key: 'agilidade', label: 'AGI' },
  { key: 'intelecto', label: 'INT' },
  { key: 'presenca', label: 'PRE' },
  { key: 'vigor', label: 'VIG' },
];

export const TRAINING_PRESETS = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100,
];

export const INPUT_CLASS =
  'w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none';

export const LABEL_CLASS =
  'text-[10px] font-semibold uppercase tracking-wider text-zinc-400';

export type EntryModalType = 'habilidade' | 'ataque' | 'ritual' | 'item';

export interface NewEntryPayload {
  title: string;
  subtitle: string;
  damage: string;
  crit: string;
  attackFormula?: string;
  critMargin?: string;
  critMultiplier?: string;
  ritualFormula?: string;
  spaces: string;
  desc: string;
}

export interface ArmagedomExtras {
  techniqueName: string;
  ab: number;
  pb: string;
  dt: number;
  extraCurrent: number;
  extraMax: number;
  rdGlobal: string;
}

export const DEFAULT_EXTRAS: ArmagedomExtras = {
  techniqueName: '',
  ab: 1,
  pb: 'EA',
  dt: 10,
  extraCurrent: 0,
  extraMax: 0,
  rdGlobal: '',
};

export interface StoredCharacter {
  id: string;
  sheet: CharacterMock;
  armagedom?: ArmagedomExtras;
}

export interface RollPopupEntry {
  id: string;
  kind: 'attack' | 'ritual' | 'free';
  title: string;
  subtitle?: string;
  attackTotal?: number;
  naturalDie?: number | null;
  isCrit?: boolean;
  critMargin?: number;
  critMultiplier?: number;
  baseDamage?: number;
  damageTotal: number;
  attackRoll?: DiceRollResult;
  damageRoll: DiceRollResult;
  error?: string;
  timestamp: number;
}