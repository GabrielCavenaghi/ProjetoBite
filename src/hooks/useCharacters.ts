import { useEffect, useState } from 'react';
import type { AttributeKey } from '../components/AttributeWheel';
import type { SheetManualDraft } from '../engine/types';
import { CHARACTER_MOCK, type CharacterMock } from '../mocks/characterMock';
import {
  DEFAULT_EXTRAS,
  type ArmagedomExtras,
  type EntryModalType,
  type NewEntryPayload,
  type StoredCharacter,
} from '../types/sheet';
import { loadInitialCharacters, saveCharacters } from '../utils/sheetHelpers';
import { formatCritLabel, parseCritConfig} from '../utils/dice'

export function useCharacters() {
  const [records, setRecords] = useState<StoredCharacter[]>(
    loadInitialCharacters
  );
  const [activeId, setActiveId] = useState<string>(
    () => records[0]?.id ?? ''
  );
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    saveCharacters(records);
  }, [records]);

  const activeRecord = records.find((r) => r.id === activeId) ?? records[0];
  const deleteTarget = deleteTargetId
    ? records.find((r) => r.id === deleteTargetId) ?? null
    : null;

  const summaries = records.map((r) => ({
    id: r.id,
    name: r.sheet.name,
    player: r.sheet.player,
    clazz: r.sheet.clazz,
    origin: r.sheet.origin,
    grau: r.sheet.grau,
    nex: r.sheet.nex,
  }));

  function selectCharacter(id: string) {
    if (!records.some((r) => r.id === id)) return false;
    setActiveId(id);
    return true;
  }

  function updateActiveSheet(updater: (prev: CharacterMock) => CharacterMock) {
    if (!activeRecord) return;
    const targetId = activeRecord.id;
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === targetId ? { ...rec, sheet: updater(rec.sheet) } : rec
      )
    );
  }

  function updateExtras(patch: Partial<ArmagedomExtras>) {
    if (!activeRecord) return;
    const targetId = activeRecord.id;
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === targetId
          ? {
              ...rec,
              armagedom: { ...DEFAULT_EXTRAS, ...rec.armagedom, ...patch },
            }
          : rec
      )
    );
  }

  function changeAttribute(key: AttributeKey, nextValue: number) {
    updateActiveSheet((prev) => ({
      ...prev,
      attributes: { ...prev.attributes, [key]: nextValue },
    }));
  }

  function createCharacter(draft: SheetManualDraft) {
    const id = `char-${Date.now()}`;
    const pv =
      draft.computedOverrides.maxPv.manualOverride ??
      draft.computedOverrides.maxPv.autoValue;
    const san =
      draft.computedOverrides.maxSan.manualOverride ??
      draft.computedOverrides.maxSan.autoValue;
    const pe =
      draft.computedOverrides.maxPe.manualOverride ??
      draft.computedOverrides.maxPe.autoValue;
    const def =
      draft.computedOverrides.defense.manualOverride ??
      draft.computedOverrides.defense.autoValue;
    const dt =
      draft.computedOverrides.dt.manualOverride ??
      draft.computedOverrides.dt.autoValue;
    const extra =
      draft.computedOverrides.extra.manualOverride ??
      draft.computedOverrides.extra.autoValue;

    const nextSheet: CharacterMock = {
      ...CHARACTER_MOCK,
      name: draft.name,
      player: draft.player,
      origin: draft.origin,
      clazz: draft.clazz,
      grau: draft.grau.replace(/^Grau\s*/i, ''),
      nex: draft.nex,
      attributes: draft.attributes,
      bars: {
        pv: { current: pv, max: pv },
        san: { current: san, max: san },
        pe: { current: pe, max: pe },
      },
      defense: { ...CHARACTER_MOCK.defense, total: def },
      abilities: [],
      rituals: [],
      attacks: [],
      inventory: [],
    };

    setRecords((prev) => [
      {
        id,
        sheet: nextSheet,
        armagedom: { ...DEFAULT_EXTRAS, dt, extraCurrent: extra },
      },
      ...prev,
    ]);
    setActiveId(id);
  }

  function confirmDelete(): { deletedActive: boolean } {
    if (!deleteTargetId) return { deletedActive: false };

    const remaining = records.filter((r) => r.id !== deleteTargetId);
    const deletedActive = activeRecord?.id === deleteTargetId;

    setRecords(remaining);
    setDeleteTargetId(null);

    if (deletedActive) {
      setActiveId(remaining[0]?.id ?? '');
    }
    return { deletedActive };
  }

  function adjustBar(key: keyof CharacterMock['bars'], delta: number) {
    updateActiveSheet((prev) => {
      const bar = prev.bars[key];
      const nextCurrent = Math.max(0, Math.min(bar.max, bar.current + delta));
      return {
        ...prev,
        bars: { ...prev.bars, [key]: { ...bar, current: nextCurrent } },
      };
    });
  }

  function setBarValue(
    key: keyof CharacterMock['bars'],
    field: 'current' | 'max',
    value: number
  ) {
    updateActiveSheet((prev) => ({
      ...prev,
      bars: { ...prev.bars, [key]: { ...prev.bars[key], [field]: value } },
    }));
  }

  function updateSkill(
    index: number,
    patch: Partial<CharacterMock['skills'][number]>
  ) {
    updateActiveSheet((prev) => ({
      ...prev,
      skills: prev.skills.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  }

  function addSkill() {
    updateActiveSheet((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          name: 'Nova Perícia',
          attr: 'INT',
          trained: false,
          trainingBonus: 0,
          otherBonus: 0,
        },
      ],
    }));
  }

  function removeSkill(index: number) {
    updateActiveSheet((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  }

  function createEntry(type: EntryModalType, payload: NewEntryPayload) {
    const title = payload.title.trim();
    if (!title) return;
    const desc = payload.desc.trim() || 'Sem descrição.';
    const currentDt = activeRecord?.armagedom?.dt ?? DEFAULT_EXTRAS.dt;

    if (type === 'habilidade') {
      updateActiveSheet((prev) => ({
        ...prev,
        abilities: [
          ...prev.abilities,
          {
            id: `hab-${Date.now()}`,
            title,
            subtitle: payload.subtitle.trim() || 'Personalizada',
            description: desc,
          },
        ],
      }));
    } else if (type === 'ritual') {
  const firstFormula = (payload.ritualFormula ?? '').trim();
  updateActiveSheet((prev) => ({
    ...prev,
    rituals: [
      ...prev.rituals,
      {
        id: `rit-${Date.now()}`,
        title,
        subtitle: payload.subtitle.trim() || `DT ${currentDt}`,
        description: desc,
        versions: [
          {
            id: `ver-${Date.now()}`,
            label: 'Base',
            formula: firstFormula,
          },
        ],
      },
    ],
  }));
        } else if (type === 'ataque') {
        const marginNum = payload.critMargin?.trim()
            ? Number(payload.critMargin.replace(',', '.'))
            : undefined;
        const multNum = payload.critMultiplier?.trim()
            ? Number(payload.critMultiplier.replace(',', '.'))
            : undefined;
        const critCfg = parseCritConfig(payload.crit, marginNum, multNum);

        updateActiveSheet((prev) => ({
            ...prev,
            attacks: [
            ...prev.attacks,
            {
                id: `atk-${Date.now()}`,
                name: title,
                damage: payload.damage.trim() || '1d8',
                crit: formatCritLabel(critCfg),
                critMargin: critCfg.multiplier > 1 ? critCfg.margin : 20,
                critMultiplier: critCfg.multiplier,
                attackFormula: (payload.attackFormula ?? '').trim() || '1d20',
                details: desc,
            },
            ],
        }));
    } else if (type === 'item') {
      updateActiveSheet((prev) => ({
        ...prev,
        inventory: [
          ...prev.inventory,
          {
            id: `inv-${Date.now()}`,
            name: title,
            equipped: false,
            badges: [{ label: 'Espaços', value: payload.spaces.trim() || '1' }],
            description: desc,
          },
        ],
      }));
    }
  }

  return {
    records,
    activeRecord,
    summaries,
    deleteTarget,
    setDeleteTargetId,
    selectCharacter,
    updateActiveSheet,
    updateExtras,
    changeAttribute,
    createCharacter,
    confirmDelete,
    adjustBar,
    setBarValue,
    updateSkill,
    addSkill,
    removeSkill,
    createEntry,
  };
}