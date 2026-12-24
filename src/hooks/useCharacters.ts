import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AttributeKey } from '../components/AttributeWheel';
import type { SheetManualDraft } from '../engine/types';
import { CHARACTER_MOCK, type CharacterMock } from '../mocks/characterMock';
import {
  deleteCharacterRemote,
  listCharactersRemote,
  upsertCharacterRemote,
  upsertCharactersBatchRemote,
} from '../services/charactersRepo';
import {
  DEFAULT_EXTRAS,
  type ArmagedomExtras,
  type EntryModalType,
  type NewEntryPayload,
  type StoredCharacter,
} from '../types/sheet';
import { formatCritLabel, parseCritConfig } from '../utils/dice';
import {
  loadInitialCharacters,
  readStoredLocalCharacters,
  saveCharacters,
} from '../utils/sheetHelpers';

export type SyncStatus = 'local' | 'loading' | 'saving' | 'saved' | 'error';
type DataSource = 'local' | 'cloud-loading' | 'cloud' | 'cloud-error';

const SAVE_DEBOUNCE_MS = 600;

function serializeRecord(rec: StoredCharacter): string {
  return JSON.stringify({
    sheet: rec.sheet,
    armagedom: { ...DEFAULT_EXTRAS, ...rec.armagedom },
  });
}

export function useCharacters(user: User | null, authLoading: boolean) {
  const userId = user?.id ?? null;

  const [records, setRecords] = useState<StoredCharacter[]>(
    loadInitialCharacters
  );
  const [activeId, setActiveId] = useState<string>(
    () => records[0]?.id ?? ''
  );
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [trackedUserId, setTrackedUserId] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>('local');
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [localImportCount, setLocalImportCount] = useState(0);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const syncedSnapshotsRef = useRef(new Map<string, string>());
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const inFlightRef = useRef(0);
  const sessionEpochRef = useRef(0);

  // Ajusta o estado quando o usuário loga/desloga (evita setState síncrono em effect)
  if (!authLoading && userId !== trackedUserId) {
    setTrackedUserId(userId);
    setDeleteTargetId(null);
    setSyncError(null);

    if (!userId) {
      const localRecords = loadInitialCharacters();
      setRecords(localRecords);
      setActiveId(localRecords[0]?.id ?? '');
      setDataSource('local');
      setLoadedUserId(null);
      setLocalImportCount(0);
      setSyncStatus('local');
    } else {
      setDataSource('cloud-loading');
      setLoadedUserId(null);
      setLocalImportCount(0);
      setSyncStatus('loading');
    }
  }

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((timer) => clearTimeout(timer));
      timersRef.current = {};
    };
  }, []);

  // Carrega dados da nuvem ao logar e limpa timers pendentes ao trocar sessão
  useEffect(() => {
    if (authLoading) return;

    sessionEpochRef.current += 1;
    const epoch = sessionEpochRef.current;
    let cancelled = false;

    Object.values(timersRef.current).forEach((timer) => clearTimeout(timer));
    timersRef.current = {};
    syncedSnapshotsRef.current.clear();
    inFlightRef.current = 0;

    if (!userId) return;

    listCharactersRemote(userId)
      .then((cloudRecords) => {
        if (cancelled || sessionEpochRef.current !== epoch) return;

        cloudRecords.forEach((rec) => {
          syncedSnapshotsRef.current.set(rec.id, serializeRecord(rec));
        });

        setRecords(cloudRecords);
        setActiveId((prev) =>
          cloudRecords.some((r) => r.id === prev)
            ? prev
            : cloudRecords[0]?.id ?? ''
        );
        setDeleteTargetId(null);
        setLoadedUserId(userId);
        setDataSource('cloud');
        setSyncStatus('saved');

        const localChars = readStoredLocalCharacters();
        const missingLocally = localChars.filter(
          (c) => !cloudRecords.some((r) => r.id === c.id)
        );
        setLocalImportCount(missingLocally.length);
      })
      .catch((err: unknown) => {
        if (cancelled || sessionEpochRef.current !== epoch) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Erro desconhecido ao carregar fichas.';
        setSyncError(msg);
        setSyncStatus('error');
        setDataSource('cloud-error');
        setLoadedUserId(null);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, authLoading, reloadTrigger]);

  // Salva no localStorage apenas quando deslogado
  useEffect(() => {
    if (authLoading || userId || dataSource !== 'local') return;
    saveCharacters(records);
  }, [records, authLoading, userId, dataSource]);

  // Salva automaticamente no Supabase com debounce por ficha
  useEffect(() => {
    if (
      authLoading ||
      !userId ||
      dataSource !== 'cloud' ||
      loadedUserId !== userId
    ) {
      return;
    }

    const epoch = sessionEpochRef.current;
    let hasDirty = false;

    records.forEach((rec) => {
      const snapshot = serializeRecord(rec);
      const lastSynced = syncedSnapshotsRef.current.get(rec.id);
      if (lastSynced === snapshot) {
        if (timersRef.current[rec.id]) {
          clearTimeout(timersRef.current[rec.id]);
          delete timersRef.current[rec.id];
        }
        return;
      }

      hasDirty = true;
      if (timersRef.current[rec.id]) {
        clearTimeout(timersRef.current[rec.id]);
      }

      timersRef.current[rec.id] = setTimeout(() => {
        delete timersRef.current[rec.id];
        if (sessionEpochRef.current !== epoch) return;

        inFlightRef.current += 1;

        upsertCharacterRemote(userId, rec)
          .then(() => {
            if (sessionEpochRef.current !== epoch) return;
            syncedSnapshotsRef.current.set(rec.id, snapshot);
            setSyncError(null);
            inFlightRef.current = Math.max(0, inFlightRef.current - 1);
            if (
              inFlightRef.current === 0 &&
              Object.keys(timersRef.current).length === 0
            ) {
              setSyncStatus('saved');
            }
          })
          .catch((err: unknown) => {
            if (sessionEpochRef.current !== epoch) return;
            inFlightRef.current = Math.max(0, inFlightRef.current - 1);
            setSyncError(
              err instanceof Error ? err.message : 'Falha ao salvar na nuvem.'
            );
            setSyncStatus('error');
          });
      }, SAVE_DEBOUNCE_MS);
    });

    if (
      !hasDirty &&
      inFlightRef.current === 0 &&
      Object.keys(timersRef.current).length === 0
    ) {
      const settleTimer = setTimeout(() => {
        if (
          sessionEpochRef.current === epoch &&
          inFlightRef.current === 0 &&
          Object.keys(timersRef.current).length === 0
        ) {
          setSyncStatus((prev) => (prev === 'saving' ? 'saved' : prev));
        }
      }, 0);
      return () => clearTimeout(settleTimer);
    }
  }, [records, authLoading, userId, dataSource, loadedUserId]);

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

  function markCloudDirty() {
    if (userId && dataSource === 'cloud' && loadedUserId === userId) {
      setSyncStatus('saving');
    }
  }

  async function importLocalCharacters() {
    if (!userId || dataSource !== 'cloud') return;

    const localChars = readStoredLocalCharacters();
    const toImport = localChars.filter(
      (c) => !records.some((r) => r.id === c.id)
    );

    if (toImport.length === 0) {
      setLocalImportCount(0);
      return;
    }

    const epoch = sessionEpochRef.current;
    inFlightRef.current += 1;
    setSyncStatus('saving');
    setSyncError(null);

    try {
      await upsertCharactersBatchRemote(userId, toImport);
      if (sessionEpochRef.current !== epoch) return;
      toImport.forEach((rec) => {
        syncedSnapshotsRef.current.set(rec.id, serializeRecord(rec));
      });
      setRecords((prev) => [...toImport, ...prev]);
      setActiveId((prev) => prev || toImport[0].id);
      setLocalImportCount(0);
      inFlightRef.current = Math.max(0, inFlightRef.current - 1);
      if (
        inFlightRef.current === 0 &&
        Object.keys(timersRef.current).length === 0
      ) {
        setSyncStatus('saved');
      }
    } catch (err: unknown) {
      if (sessionEpochRef.current !== epoch) return;
      inFlightRef.current = Math.max(0, inFlightRef.current - 1);
      setSyncError(
        err instanceof Error ? err.message : 'Erro ao importar fichas locais.'
      );
      setSyncStatus('error');
    }
  }

  function dismissLocalImport() {
    setLocalImportCount(0);
  }

  async function retrySync() {
    if (!userId) return;

    if (dataSource === 'cloud-error') {
      setDataSource('cloud-loading');
      setSyncStatus('loading');
      setSyncError(null);
      setReloadTrigger((n) => n + 1);
      return;
    }

    const dirty = records.filter(
      (rec) => syncedSnapshotsRef.current.get(rec.id) !== serializeRecord(rec)
    );

    if (dirty.length === 0) {
      setSyncError(null);
      setSyncStatus('saved');
      return;
    }

    dirty.forEach((rec) => {
      if (timersRef.current[rec.id]) {
        clearTimeout(timersRef.current[rec.id]);
        delete timersRef.current[rec.id];
      }
    });

    const epoch = sessionEpochRef.current;
    inFlightRef.current += 1;
    setSyncStatus('saving');
    setSyncError(null);
    try {
      await upsertCharactersBatchRemote(userId, dirty);
      if (sessionEpochRef.current !== epoch) return;
      dirty.forEach((rec) => {
        syncedSnapshotsRef.current.set(rec.id, serializeRecord(rec));
      });
      inFlightRef.current = Math.max(0, inFlightRef.current - 1);
      if (
        inFlightRef.current === 0 &&
        Object.keys(timersRef.current).length === 0
      ) {
        setSyncStatus('saved');
      }
    } catch (err: unknown) {
      if (sessionEpochRef.current !== epoch) return;
      inFlightRef.current = Math.max(0, inFlightRef.current - 1);
      setSyncError(
        err instanceof Error ? err.message : 'Falha ao sincronizar.'
      );
      setSyncStatus('error');
    }
  }

  function selectCharacter(id: string) {
    if (!records.some((r) => r.id === id)) return false;
    setActiveId(id);
    return true;
  }

  function updateActiveSheet(updater: (prev: CharacterMock) => CharacterMock) {
    if (!activeRecord) return;
    const targetId = activeRecord.id;
    markCloudDirty();
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === targetId ? { ...rec, sheet: updater(rec.sheet) } : rec
      )
    );
  }

  function updateExtras(patch: Partial<ArmagedomExtras>) {
    if (!activeRecord) return;
    const targetId = activeRecord.id;
    markCloudDirty();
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

    markCloudDirty();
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

    const targetId = deleteTargetId;
    const remaining = records.filter((r) => r.id !== targetId);
    const deletedActive = activeRecord?.id === targetId;

    if (timersRef.current[targetId]) {
      clearTimeout(timersRef.current[targetId]);
      delete timersRef.current[targetId];
    }
    syncedSnapshotsRef.current.delete(targetId);

    setRecords(remaining);
    setDeleteTargetId(null);

    if (deletedActive) {
      setActiveId(remaining[0]?.id ?? '');
    }

    if (userId && dataSource === 'cloud') {
      const epoch = sessionEpochRef.current;
      inFlightRef.current += 1;
      setSyncStatus('saving');
      deleteCharacterRemote(userId, targetId)
        .then(() => {
          if (sessionEpochRef.current !== epoch) return;
          setSyncError(null);
          inFlightRef.current = Math.max(0, inFlightRef.current - 1);
          if (
            inFlightRef.current === 0 &&
            Object.keys(timersRef.current).length === 0
          ) {
            setSyncStatus('saved');
          }
        })
        .catch((err: unknown) => {
          if (sessionEpochRef.current !== epoch) return;
          inFlightRef.current = Math.max(0, inFlightRef.current - 1);
          setSyncError(
            err instanceof Error
              ? err.message
              : 'Erro ao deletar ficha na nuvem.'
          );
          setSyncStatus('error');
        });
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
    syncStatus,
    syncError,
    localImportCount,
    importLocalCharacters,
    dismissLocalImport,
    retrySync,
  };
}