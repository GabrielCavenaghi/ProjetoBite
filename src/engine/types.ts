export type FieldMode = 'auto' | 'manual';

export interface ModeField<T> {
  mode: FieldMode;
  autoValue: T;
  manualOverride?: T;
}

export function resolveField<T>(field: ModeField<T>): T {
  if (field.mode === 'manual' && field.manualOverride !== undefined) {
    return field.manualOverride;
  }
  return field.autoValue;
}

export type ArmagedomClass =
  | 'Invocador'
  | 'Inato'
  | 'Amaldiçoado'
  | 'Mestre Jujutsu'
  | 'Shinobi'
  | 'Restringido';

export type ArmagedomGrau =
  | 'Grau 4'
  | 'Grau 3'
  | 'Grau 2'
  | 'Grau 1'
  | 'Grau 1+'
  | 'Grau Especial'
  | 'Grau Ultra Especial';

export interface SheetDraftInput {
  name: string;
  player: string;
  origin: string;
  clazz: ArmagedomClass;
  grau: ArmagedomGrau;
  nex: number;
  attributes: {
    forca: number;
    agilidade: number;
    vigor: number;
    intelecto: number;
    presenca: number;
  };
  technique: {
    name: string;
    abAttr: 'forca' | 'agilidade' | 'vigor' | 'intelecto' | 'presenca';
    pbSkill: string;
    innateCostTier: 'Especial' | 'Extraordinário' | 'Alto' | 'Médio' | 'Baixo' | 'Precário';
    affinity: boolean;
  };
  clanBonusPoints: number; // ex.: Líder de clã com +4 pontos ou modificadores manuais
}

export interface ComputedSheetFields {
  lp: ModeField<number>;
  dt: ModeField<number>;
  defense: ModeField<number>;
  maxPv: ModeField<number>;
  maxPe: ModeField<number>;
  maxSan: ModeField<number>;
  techniquePoints: ModeField<number>;
}


export function setManualField<T>(field: ModeField<T>, value: T): ModeField<T> {
  return {
    ...field,
    mode: 'manual',
    manualOverride: value,
  };
}

export function resetFieldToAuto<T>(field: ModeField<T>): ModeField<T> {
  return {
    ...field,
    mode: 'auto',
  };
}

export type ArmagedomAbilityRank =
  | 'Alfa'
  | 'N0'
  | 'N1'
  | 'N2'
  | 'N3'
  | 'N4'
  | 'N5'
  | 'N6'
  | 'Beta';

export interface ArmagedomAbilityMeta {
  rank: ArmagedomAbilityRank;
  casting?: string;
  range?: string;
  target?: string;
  duration?: string;
  resistance?: string;
  cost?: string;
}

export interface SheetManualDraft {
  name: string;
  player: string;
  origin: string;
  clazz: string;
  grau: string;
  nex: number;
  attributes: {
    forca: number;
    agilidade: number;
    vigor: number;
    intelecto: number;
    presenca: number;
  };
  computedOverrides: {
    lp: ModeField<number>;
    dt: ModeField<number>;
    defense: ModeField<number>;
    maxPv: ModeField<number>;
    maxPe: ModeField<number>;
    maxSan: ModeField<number>;
    piOrPg: ModeField<number>;
  };
}