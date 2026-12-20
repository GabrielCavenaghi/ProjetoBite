import type { ComputedSheetFields, ModeField, SheetDraftInput } from './types';

const CLASS_BASE: Record<
  SheetDraftInput['clazz'],
  { pv0: number; pvStep: number; pe0: number; peStep: number; san0: number; sanStep: number }
> = {
  Invocador: { pv0: 15, pvStep: 3, pe0: 8, peStep: 6, san0: 23, sanStep: 6 },
  Inato: { pv0: 21, pvStep: 7, pe0: 6, peStep: 4, san0: 17, sanStep: 4 },
  Amaldiçoado: { pv0: 18, pvStep: 4, pe0: 5, peStep: 5, san0: 25, sanStep: 8 },
  'Mestre Jujutsu': { pv0: 19, pvStep: 4, pe0: 10, peStep: 5, san0: 20, sanStep: 5 },
  Shinobi: { pv0: 20, pvStep: 5, pe0: 7, peStep: 4, san0: 20, sanStep: 7 },
  Restringido: { pv0: 22, pvStep: 10, pe0: 5, peStep: 4, san0: 20, sanStep: 5 },
};

function makeAutoField<T>(value: T, existing?: ModeField<T>): ModeField<T> {
  return {
    mode: existing?.mode ?? 'auto',
    autoValue: value,
    manualOverride: existing?.manualOverride,
  };
}

export function computeArmagedomFields(
  input: SheetDraftInput,
  existing?: Partial<ComputedSheetFields>
): ComputedSheetFields {
  const steps = Math.max(0, Math.floor(input.nex / 5));
  const base = CLASS_BASE[input.clazz];
  const ab = input.attributes[input.technique.abAttr];

  const lpAuto = Math.max(1, Math.floor(input.nex / 5) + input.attributes.presenca);
  const dtAuto = 10 + lpAuto + Math.floor(input.nex / 2) + ab;
  const defenseAuto = 10 + input.attributes.agilidade;

  const maxPvAuto = Math.max(1, base.pv0 + input.attributes.vigor + steps * (base.pvStep + input.attributes.vigor));
  const maxPeAuto = Math.max(1, base.pe0 + input.attributes.presenca + steps * (base.peStep + input.attributes.presenca));
  const maxSanAuto = Math.max(1, base.san0 + steps * base.sanStep);
  const techniquePointsAuto = Number((ab * 1.5).toFixed(1));

  return {
    lp: makeAutoField(lpAuto, existing?.lp),
    dt: makeAutoField(dtAuto, existing?.dt),
    defense: makeAutoField(defenseAuto, existing?.defense),
    maxPv: makeAutoField(maxPvAuto, existing?.maxPv),
    maxPe: makeAutoField(maxPeAuto, existing?.maxPe),
    maxSan: makeAutoField(maxSanAuto, existing?.maxSan),
    techniquePoints: makeAutoField(techniquePointsAuto, existing?.techniquePoints),
  };
}

import type { SheetManualDraft } from './types';

export function createManualSheetDraft(
  partial?: Partial<Omit<SheetManualDraft, 'attributes' | 'computedOverrides'>> & {
    attributes?: Partial<SheetManualDraft['attributes']>;
  }
): SheetManualDraft {
  const attributes = {
    forca: 1,
    agilidade: 1,
    vigor: 1,
    intelecto: 1,
    presenca: 1,
    ...partial?.attributes,
  };

  const makeManual = (value: number) => ({
    mode: 'manual' as const,
    autoValue: value,
    manualOverride: value,
  });

  return {
    name: partial?.name ?? 'Novo Agente',
    player: partial?.player ?? '',
    origin: partial?.origin ?? '',
    clazz: partial?.clazz ?? '',
    grau: partial?.grau ?? 'Grau 4',
    nex: partial?.nex ?? 5,
    attributes,
    computedOverrides: {
      lp: makeManual(0),
      dt: makeManual(10),
      defense: makeManual(10 + attributes.agilidade),
      maxPv: makeManual(20),
      maxPe: makeManual(10),
      maxSan: makeManual(20),
      piOrPg: makeManual(0),
    },
  };
}

/** Stub reservado para o futuro update do modo Auto (não altera overrides manuais). */
export function syncAutoValuesPlaceholder(draft: SheetManualDraft): SheetManualDraft {
  return draft;
}