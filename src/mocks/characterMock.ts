import type { SheetTab } from '../components/SheetShell';

export interface CharacterMock {
  name: string;
  player: string;
  origin: string;
  clazz: string;
  grau: string;
  nex: number;
  pePerTurn: number;
  movement: string;
  attributes: {
    forca: number;
    agilidade: number;
    vigor: number;
    intelecto: number;
    presenca: number;
  };
  bars: {
    pv: { current: number; max: number };
    san: { current: number; max: number };
    pe: { current: number; max: number };
  };
  defense: {
    total: number;
    block: number;
    dodge: number;
    protection: string;
    resistances: string;
    proficiencies: string;
  };
  skills: {
    name: string;
    attr: 'FOR' | 'AGI' | 'VIG' | 'INT' | 'PRE';
    trained: boolean;
    trainingBonus: number;
    otherBonus: number;
  }[];
    attacks: {
      id: string;
      name: string;
      damage: string;
      crit: string;
      details: string;
      attackFormula?: string;
      critMargin?: number;
      critMultiplier?: number;
    }[];
  abilities: {
    id: string;
    title: string;
    subtitle: string;
    description: string;
  }[];
  rituals: {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    versions?: RitualVersion[];
  }[];
  inventory: {
    id: string;
    name: string;
    equipped: boolean;
    badges: { label: string; value: string }[];
    description: string;
  }[];
  description: {
    notes: string;
    appearance: string;
    personality: string;
    history: string;
    goal: string;
  };
}

export interface RitualVersion {
  id: string;
  label: string;
  formula: string;
}

export const CHARACTER_MOCK: CharacterMock = {
  name: 'Marcos',
  player: 'Ca',
  origin: 'Religioso',
  clazz: 'Feiticeiro Invocador',
  grau: '2',
  nex: 25,
  pePerTurn: 5,
  movement: '9 m / 6 q',
  attributes: {
    forca: 1,
    agilidade: 1,
    vigor: 1,
    intelecto: 4,
    presenca: 3,
  },
  bars: {
    pv: { current: 39, max: 39 },
    san: { current: 36, max: 36 },
    pe: { current: 45, max: 45 },
  },
  defense: {
    total: 18,
    block: 0,
    dodge: 24,
    protection: 'Rekki (暦器)',
    resistances: 'Mundano 2 / Conhecimento 10',
    proficiencies: 'Todas',
  },
  skills: [
    { name: 'Acrobacia', attr: 'AGI', trained: true, trainingBonus: 0, otherBonus: 0 },
    { name: 'Atletismo', attr: 'FOR', trained: false, trainingBonus: 0, otherBonus: 0 },
    { name: 'Fortitude', attr: 'VIG', trained: false, trainingBonus: 0, otherBonus: 0 },
    { name: 'Iniciativa', attr: 'AGI', trained: true, trainingBonus: 5, otherBonus: 0 },
    { name: 'Intuição', attr: 'PRE', trained: true, trainingBonus: 0, otherBonus: 2 },
    { name: 'Luta', attr: 'FOR', trained: false, trainingBonus: 0, otherBonus: 0 },
    { name: 'Ocultismo', attr: 'INT', trained: true, trainingBonus: 5, otherBonus: 5 },
    { name: 'Percepção', attr: 'PRE', trained: true, trainingBonus: 5, otherBonus: 0 },
    { name: 'Reflexos', attr: 'AGI', trained: true, trainingBonus: 5, otherBonus: 0 },
    { name: 'Vontade', attr: 'PRE', trained: true, trainingBonus: 5, otherBonus: 2 },
  ],
  attacks: [
    {
      id: 'atk-1',
      name: 'Kokki (黑器)',
      damage: '3d4',
      crit: 'x4',
      details: 'Arma amaldiçoada equipada • **AB** aplicado no teste de ataque.',
    },
    {
      id: 'atk-2',
      name: 'Corte de Escuridão',
      damage: '5d8 + PRE',
      crit: 'x2',
      details: 'Conjuração: Padrão • Alcance: Curto • Dano de Morte.',
    },
  ],
  abilities: [
    {
      id: 'hab-1',
      title: '1. Especialista em invocações',
      subtitle: 'Habilidade de Técnica • Armagedom',
      description: 'Amplia a coordenação com invocações e fortalece **DT** em cenas de combate.',
    },
    {
      id: 'hab-2',
      title: 'Infusão Celestial',
      subtitle: 'Habilidade Beta • Custo: 1 extra',
      description:
        'Conjuração: Ação de Movimento • **Ouro**: ×0,33 PV Atual / ×0,33 RD • **Prata**: ×1,00 PV Atual / ×1,00 RD[cite: 17].',
    },
  ],
  rituals: [
    {
      id: 'rit-1',
      title: 'ADORMEÇA',
      subtitle: 'Nível 1 • DT 18',
      description: 'Aplica condição de sono em alvo dentro do alcance; **TR** reduz o efeito.',
    },
  ],
  inventory: [
    {
      id: 'inv-1',
      name: 'Kokki (黑器)',
      equipped: true,
      badges: [
        { label: 'Dano', value: '3d4' },
        { label: 'Crítico', value: 'x4' },
      ],
      description: 'Item de combate principal com **Encantamento** ativo.',
    },
    {
      id: 'inv-2',
      name: 'Rekki (暦器)',
      equipped: true,
      badges: [{ label: 'Defesa', value: '+7' }],
      description: 'Proteção leve integrada ao cálculo de **DF**.',
    },
  ],
  description: {
    notes: 'Se sente frustrado por não ter sido capaz de proteger sua família e vila',
    appearance: 'Olhos azuis, com cabelos loiros, 1,80m',
    personality: 'Teimoso, metódico, gosta de aprender',
    history: 'Infância, relação com a família, eventos bons e ruins...',
    goal: 'Quer aprender, já que saber é poder, mas sempre se lembra do custo.',
  },
};

export const INITIAL_TAB: SheetTab = 'combate';