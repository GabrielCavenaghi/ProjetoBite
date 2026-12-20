import { useEffect, useState } from 'react';
import { AccordionCard } from './components/AccordionCard';
import { AttributeWheel, type AttributeKey } from './components/AttributeWheel';
import { ModalShell } from './components/ModalShell';
import { RichTextDescription } from './components/RichTextDescription';
import { SheetShell, type SheetTab } from './components/SheetShell';
import type { SheetManualDraft } from './engine/types';
import { CHARACTER_MOCK, INITIAL_TAB, type CharacterMock } from './mocks/characterMock';
import { CharactersHubPage } from './pages/CharactersHubPage';
import { CreateCharacterPage } from './pages/CreateCharacterPage';
import { LandingPage } from './pages/LandingPage';

const STORAGE_KEY = 'armagedom_characters_v1';

const NEX_OPTIONS: number[] = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50,
  55, 60, 65, 70, 75, 80, 85, 90, 95,
  99,
  99.1, 99.2, 99.3, 99.4, 99.5, 99.6, 99.7, 99.8, 99.9,
  99.99,
];

const GRAU_OPTIONS = [
  '4',
  '3',
  '2',
  '1',
  '1+',
  'Semi Especial',
  'Especial',
  'Ultra Especial',
];

const ATTR_KEYS: { key: AttributeKey; label: CharacterMock['skills'][number]['attr'] }[] = [
  { key: 'forca', label: 'FOR' },
  { key: 'agilidade', label: 'AGI' },
  { key: 'intelecto', label: 'INT' },
  { key: 'presenca', label: 'PRE' },
  { key: 'vigor', label: 'VIG' },
];

const TRAINING_PRESETS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100];

const INPUT_CLASS =
  'w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none';
const LABEL_CLASS = 'text-[10px] font-semibold uppercase tracking-wider text-zinc-400';

interface ArmagedomExtras {
  techniqueName: string;
  ab: number;
  pb: string;
  dt: number;
  piCurrent: number;
  piMax: number;
  rdGlobal: string;
}

const DEFAULT_EXTRAS: ArmagedomExtras = {
  techniqueName: '',
  ab: 1,
  pb: 'EA',
  dt: 10,
  piCurrent: 0,
  piMax: 0,
  rdGlobal: '',
};

interface StoredCharacter {
  id: string;
  sheet: CharacterMock;
  armagedom?: ArmagedomExtras;
}

function formatNex(value: number): string {
  return `${String(value).replace('.', ',')}%`;
}

function parseIntOrZero(raw: string): number {
  if (raw.trim() === '') return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getAttrValue(attrs: CharacterMock['attributes'], attr: string): number {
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

function loadInitialCharacters(): StoredCharacter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredCharacter[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignora erro de storage e usa o mock inicial
  }
  return [{ id: 'marcos-mock', sheet: CHARACTER_MOCK, armagedom: DEFAULT_EXTRAS }];
}

function ResourceBar({
  label,
  current,
  max,
  colorClass,
  editMode,
  onAdjust,
  onSetCurrent,
  onSetMax,
}: {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  editMode: boolean;
  onAdjust: (delta: number) => void;
  onSetCurrent: (value: number) => void;
  onSetMax: (value: number) => void;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;

  if (editMode) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-200">
            {label}
          </span>
          <span className={`h-2 w-12 rounded-full ${colorClass}`} aria-hidden="true" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className={LABEL_CLASS}>Atual</span>
            <input
              type="number"
              value={current}
              onChange={(e) => onSetCurrent(parseIntOrZero(e.target.value))}
              className={`${INPUT_CLASS} text-center font-mono`}
            />
          </label>
          <label className="space-y-0.5">
            <span className={LABEL_CLASS}>Máximo</span>
            <input
              type="number"
              min={0}
              value={max}
              onChange={(e) => onSetMax(Math.max(0, parseIntOrZero(e.target.value)))}
              className={`${INPUT_CLASS} text-center font-mono`}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
        <span>{label}</span>
        <span>
          {current} / {max}
        </span>
      </div>
      <div className="relative flex h-6 items-center overflow-hidden rounded border border-zinc-800 bg-zinc-950">
        <div className={`h-full transition-all ${colorClass}`} style={{ width: `${pct}%` }} />
        <div className="absolute inset-0 flex items-center justify-between px-1.5 text-xs font-bold text-white">
          <button
            type="button"
            onClick={() => onAdjust(-5)}
            className="rounded px-1 hover:bg-black/30"
          >
            &lt;&lt;
          </button>
          <button
            type="button"
            onClick={() => onAdjust(-1)}
            className="rounded px-1 hover:bg-black/30"
          >
            &lt;
          </button>
          <span className="drop-shadow">{current}</span>
          <button
            type="button"
            onClick={() => onAdjust(1)}
            className="rounded px-1 hover:bg-black/30"
          >
            &gt;
          </button>
          <button
            type="button"
            onClick={() => onAdjust(5)}
            className="rounded px-1 hover:bg-black/30"
          >
            &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const [records, setRecords] = useState<StoredCharacter[]>(loadInitialCharacters);
  const [activeId, setActiveId] = useState<string>(() => records[0].id);
  const [view, setView] = useState<'landing' | 'sheets' | 'create' | 'sheet'>('landing');
  const [editMode, setEditMode] = useState(false);

  const activeRecord = records.find((r) => r.id === activeId) ?? records[0];
  const char = activeRecord.sheet;
  const extras: ArmagedomExtras = { ...DEFAULT_EXTRAS, ...activeRecord.armagedom };

  const [skillFilter, setSkillFilter] = useState('');
  const [tabFilter, setTabFilter] = useState('');
  const [modalOpen, setModalOpen] = useState<null | 'habilidade' | 'ataque' | 'ritual' | 'item'>(
    null
  );
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftDamage, setDraftDamage] = useState('');
  const [draftCrit, setDraftCrit] = useState('');
  const [draftSpaces, setDraftSpaces] = useState('1');
  const [draftDesc, setDraftDesc] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignora falha de quota em modo privado
    }
  }, [records]);

  function updateActiveSheet(updater: (prev: CharacterMock) => CharacterMock) {
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === activeRecord.id ? { ...rec, sheet: updater(rec.sheet) } : rec
      )
    );
  }

  function updateExtras(patch: Partial<ArmagedomExtras>) {
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === activeRecord.id
          ? { ...rec, armagedom: { ...DEFAULT_EXTRAS, ...rec.armagedom, ...patch } }
          : rec
      )
    );
  }

  function handleSelectCharacter(id: string) {
    const found = records.find((r) => r.id === id);
    if (!found) return;
    setActiveId(found.id);
    setEditMode(false);
    setView('sheet');
  }

  function handleAttributeChange(key: AttributeKey, nextValue: number) {
    updateActiveSheet((prev) => ({
      ...prev,
      attributes: { ...prev.attributes, [key]: nextValue },
    }));
  }

  function handleCreateCharacter(draft: SheetManualDraft) {
    const id = `char-${Date.now()}`;
    const pv =
      draft.computedOverrides.maxPv.manualOverride ?? draft.computedOverrides.maxPv.autoValue;
    const san =
      draft.computedOverrides.maxSan.manualOverride ?? draft.computedOverrides.maxSan.autoValue;
    const pe =
      draft.computedOverrides.maxPe.manualOverride ?? draft.computedOverrides.maxPe.autoValue;
    const def =
      draft.computedOverrides.defense.manualOverride ?? draft.computedOverrides.defense.autoValue;
    const dt =
      draft.computedOverrides.dt.manualOverride ?? draft.computedOverrides.dt.autoValue;
    const pi =
      draft.computedOverrides.piOrPg.manualOverride ?? draft.computedOverrides.piOrPg.autoValue;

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
      { id, sheet: nextSheet, armagedom: { ...DEFAULT_EXTRAS, dt, piCurrent: pi } },
      ...prev,
    ]);
    setActiveId(id);
    setEditMode(true);
    setView('sheet');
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
      bars: {
        ...prev.bars,
        [key]: { ...prev.bars[key], [field]: value },
      },
    }));
  }

  function updateSkill(index: number, patch: Partial<CharacterMock['skills'][number]>) {
    updateActiveSheet((prev) => ({
      ...prev,
      skills: prev.skills.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  }

  function addSkill() {
    setSkillFilter('');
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

  function openModal(type: 'habilidade' | 'ataque' | 'ritual' | 'item') {
    setDraftTitle('');
    setDraftSubtitle('');
    setDraftDamage('');
    setDraftCrit('');
    setDraftSpaces('1');
    setDraftDesc('');
    setModalOpen(type);
  }

  function closeModal() {
    setModalOpen(null);
    setDraftTitle('');
    setDraftSubtitle('');
    setDraftDamage('');
    setDraftCrit('');
    setDraftSpaces('1');
    setDraftDesc('');
  }

  function handleCreateMockEntry() {
    const title = draftTitle.trim();
    if (!title || !modalOpen) return;
    const desc = draftDesc.trim() || 'Sem descrição.';

    if (modalOpen === 'habilidade') {
      updateActiveSheet((prev) => ({
        ...prev,
        abilities: [
          ...prev.abilities,
          {
            id: `hab-${Date.now()}`,
            title,
            subtitle: draftSubtitle.trim() || 'Personalizada',
            description: desc,
          },
        ],
      }));
    } else if (modalOpen === 'ritual') {
      updateActiveSheet((prev) => ({
        ...prev,
        rituals: [
          ...prev.rituals,
          {
            id: `rit-${Date.now()}`,
            title,
            subtitle: draftSubtitle.trim() || `DT ${extras.dt}`,
            description: desc,
          },
        ],
      }));
    } else if (modalOpen === 'ataque') {
      updateActiveSheet((prev) => ({
        ...prev,
        attacks: [
          ...prev.attacks,
          {
            id: `atk-${Date.now()}`,
            name: title,
            damage: draftDamage.trim() || '1d8',
            crit: draftCrit.trim() || 'x2',
            details: desc,
          },
        ],
      }));
    } else if (modalOpen === 'item') {
      updateActiveSheet((prev) => ({
        ...prev,
        inventory: [
          ...prev.inventory,
          {
            id: `inv-${Date.now()}`,
            name: title,
            equipped: false,
            badges: [{ label: 'Espaços', value: draftSpaces.trim() || '1' }],
            description: desc,
          },
        ],
      }));
    }

    setTabFilter('');
    closeModal();
  }

  const summaries = records.map((r) => ({
    id: r.id,
    name: r.sheet.name,
    player: r.sheet.player,
    clazz: r.sheet.clazz,
    origin: r.sheet.origin,
    grau: r.sheet.grau,
    nex: r.sheet.nex,
  }));

  if (view === 'landing') {
    return (
      <LandingPage
        characters={summaries}
        onStartCreate={() => setView('create')}
        onOpenCharacters={() => setView('sheets')}
        onSelectCharacter={handleSelectCharacter}
      />
    );
  }

  if (view === 'sheets') {
    return (
      <CharactersHubPage
        characters={summaries}
        onBackLanding={() => setView('landing')}
        onCreateNew={() => setView('create')}
        onOpenSheet={handleSelectCharacter}
      />
    );
  }

  if (view === 'create') {
    return (
      <CreateCharacterPage
        onCancel={() => setView('sheets')}
        onCreate={handleCreateCharacter}
      />
    );
  }

  const grauChoices = GRAU_OPTIONS.includes(char.grau)
    ? GRAU_OPTIONS
    : [char.grau, ...GRAU_OPTIONS];
  const nexChoices = NEX_OPTIONS.includes(char.nex)
    ? NEX_OPTIONS
    : [...NEX_OPTIONS, char.nex].sort((a, b) => a - b);

  const header = (
    <div className="flex w-full max-w-none flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={() => setView('landing')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-purple-500/50 bg-zinc-900 text-xs font-bold text-purple-300 hover:border-purple-400"
          title="Voltar ao início"
        >
          {(char.name || 'AG').slice(0, 2).toUpperCase()}
        </button>

        {editMode ? (
          <div className="grid w-full max-w-4xl grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Personagem</span>
              <input
                type="text"
                value={char.name}
                onChange={(e) => updateActiveSheet((prev) => ({ ...prev, name: e.target.value }))}
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Jogador</span>
              <input
                type="text"
                value={char.player}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, player: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Origem</span>
              <input
                type="text"
                value={char.origin}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, origin: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Classe</span>
              <input
                type="text"
                value={char.clazz}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, clazz: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Grau</span>
              <select
                value={char.grau}
                onChange={(e) => updateActiveSheet((prev) => ({ ...prev, grau: e.target.value }))}
                className={INPUT_CLASS}
              >
                {grauChoices.map((g) => (
                  <option key={g} value={g} className="bg-[#18181b] text-white">
                    Grau {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>NEX</span>
              <select
                value={char.nex}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, nex: Number(e.target.value) }))
                }
                className={INPUT_CLASS}
              >
                {nexChoices.map((value) => (
                  <option key={value} value={value} className="bg-[#18181b] text-white">
                    {formatNex(value)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-4">
            <div>
              <span className="text-zinc-500">PERSONAGEM </span>
              <span className="font-semibold text-white">{char.name}</span>
            </div>
            <div>
              <span className="text-zinc-500">JOGADOR </span>
              <span className="font-semibold text-white">{char.player}</span>
            </div>
            <div>
              <span className="text-zinc-500">ORIGEM </span>
              <span className="font-semibold text-white">{char.origin}</span>
            </div>
            <div>
              <span className="text-zinc-500">CLASSE </span>
              <span className="font-semibold text-white">{char.clazz}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!editMode && (
          <span className="rounded border border-purple-500/60 bg-purple-950/40 px-3 py-1.5 text-xs font-semibold text-purple-200">
            Grau {char.grau} • NEX {formatNex(char.nex)}
          </span>
        )}
        <button
          type="button"
          onClick={() => setEditMode((prev) => !prev)}
          className={`rounded border px-3 py-1.5 text-xs font-bold transition-colors ${editMode
              ? 'border-purple-400 bg-purple-600 text-white hover:bg-purple-500'
              : 'border-purple-500/60 bg-purple-950/30 text-purple-200 hover:bg-purple-600 hover:text-white'
            }`}
        >
          {editMode ? 'Concluir Edição' : 'Modo Edição'}
        </button>
        <button
          type="button"
          disabled
          title="Cálculo automático reservado para atualização futura"
          className="cursor-not-allowed rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-600"
        >
          Auto (em breve)
        </button>
        <button
          type="button"
          onClick={() => setView('sheets')}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-purple-500 hover:text-white"
        >
          Personagens
        </button>
        <button
          type="button"
          onClick={() => setView('create')}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-purple-500 hover:text-white"
        >
          Nova Ficha
        </button>
      </div>
    </div>
  );

  const sidebar = (
    <>
      <div
        className={`rounded-md border bg-[#18181b] p-3 ${editMode ? 'border-purple-500/50' : 'border-zinc-800'
          }`}
      >
        <AttributeWheel values={char.attributes} onChange={handleAttributeChange} />
        {editMode && (
          <div className="mt-2 grid grid-cols-5 gap-1.5 border-t border-zinc-800 pt-2.5">
            {ATTR_KEYS.map(({ key, label }) => (
              <label key={key} className="space-y-0.5 text-center">
                <span className="block text-[10px] font-bold text-purple-400">{label}</span>
                <input
                  type="number"
                  value={char.attributes[key]}
                  onChange={(e) => handleAttributeChange(key, parseIntOrZero(e.target.value))}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-xs text-white focus:border-purple-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-3 gap-2 rounded-md border bg-[#18181b] p-2.5 text-center text-xs ${editMode ? 'border-purple-500/50' : 'border-zinc-800'
          }`}
      >
        {editMode ? (
          <>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>NEX</span>
              <select
                value={char.nex}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, nex: Number(e.target.value) }))
                }
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center text-[11px] font-bold text-white focus:border-purple-500 focus:outline-none"
              >
                {nexChoices.map((value) => (
                  <option key={value} value={value} className="bg-[#18181b] text-white">
                    {formatNex(value)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>LP / PE</span>
              <input
                type="number"
                value={char.pePerTurn}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({
                    ...prev,
                    pePerTurn: parseIntOrZero(e.target.value),
                  }))
                }
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-xs font-bold text-white focus:border-purple-500 focus:outline-none"
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>DESLOC.</span>
              <input
                type="text"
                value={char.movement}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({ ...prev, movement: e.target.value }))
                }
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center text-xs font-bold text-white focus:border-purple-500 focus:outline-none"
              />
            </label>
          </>
        ) : (
          <>
            <div>
              <div className="text-[10px] text-zinc-500">NEX</div>
              <div className="font-bold text-white">{formatNex(char.nex)}</div>
            </div>
            <div>
              <div className="text-[10px] text-zinc-500">LP / PE</div>
              <div className="font-bold text-white">{char.pePerTurn}</div>
            </div>
            <div>
              <div className="text-[10px] text-zinc-500">DESLOC.</div>
              <div className="font-bold text-white">{char.movement}</div>
            </div>
          </>
        )}
      </div>

      <div
        className={`space-y-2.5 rounded-md border bg-[#18181b] p-3 ${editMode ? 'border-purple-500/50' : 'border-zinc-800'
          }`}
      >
        <ResourceBar
          label="Vida"
          current={char.bars.pv.current}
          max={char.bars.pv.max}
          colorClass="bg-red-700"
          editMode={editMode}
          onAdjust={(d) => adjustBar('pv', d)}
          onSetCurrent={(v) => setBarValue('pv', 'current', v)}
          onSetMax={(v) => setBarValue('pv', 'max', v)}
        />
        <ResourceBar
          label="Sanidade"
          current={char.bars.san.current}
          max={char.bars.san.max}
          colorClass="bg-indigo-600"
          editMode={editMode}
          onAdjust={(d) => adjustBar('san', d)}
          onSetCurrent={(v) => setBarValue('san', 'current', v)}
          onSetMax={(v) => setBarValue('san', 'max', v)}
        />
        <ResourceBar
          label="Esforço"
          current={char.bars.pe.current}
          max={char.bars.pe.max}
          colorClass="bg-amber-600"
          editMode={editMode}
          onAdjust={(d) => adjustBar('pe', d)}
          onSetCurrent={(v) => setBarValue('pe', 'current', v)}
          onSetMax={(v) => setBarValue('pe', 'max', v)}
        />
      </div>

      <div
        className={`space-y-2 rounded-md border bg-[#18181b] p-3 text-xs ${editMode ? 'border-purple-500/50' : 'border-zinc-800'
          }`}
      >
        {editMode ? (
          <>
            <div className="grid grid-cols-3 gap-2 border-b border-zinc-800 pb-2.5">
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>Defesa</span>
                <input
                  type="number"
                  value={char.defense.total}
                  onChange={(e) =>
                    updateActiveSheet((prev) => ({
                      ...prev,
                      defense: { ...prev.defense, total: parseIntOrZero(e.target.value) },
                    }))
                  }
                  className={`${INPUT_CLASS} text-center font-mono font-bold`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>Bloqueio</span>
                <input
                  type="number"
                  value={char.defense.block}
                  onChange={(e) =>
                    updateActiveSheet((prev) => ({
                      ...prev,
                      defense: { ...prev.defense, block: parseIntOrZero(e.target.value) },
                    }))
                  }
                  className={`${INPUT_CLASS} text-center font-mono font-bold`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>Esquiva</span>
                <input
                  type="number"
                  value={char.defense.dodge}
                  onChange={(e) =>
                    updateActiveSheet((prev) => ({
                      ...prev,
                      defense: { ...prev.defense, dodge: parseIntOrZero(e.target.value) },
                    }))
                  }
                  className={`${INPUT_CLASS} text-center font-mono font-bold`}
                />
              </label>
            </div>
            <label className="block space-y-0.5">
              <span className={LABEL_CLASS}>Proteção</span>
              <input
                type="text"
                value={char.defense.protection}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({
                    ...prev,
                    defense: { ...prev.defense, protection: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="block space-y-0.5">
              <span className={LABEL_CLASS}>Resistências</span>
              <input
                type="text"
                value={char.defense.resistances}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({
                    ...prev,
                    defense: { ...prev.defense, resistances: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="block space-y-0.5">
              <span className={LABEL_CLASS}>Proficiências</span>
              <input
                type="text"
                value={char.defense.proficiencies}
                onChange={(e) =>
                  updateActiveSheet((prev) => ({
                    ...prev,
                    defense: { ...prev.defense, proficiencies: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </label>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div>
                <div className="text-2xl font-extrabold text-white">{char.defense.total}</div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-400">Defesa</div>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-[10px] text-zinc-500">BLOQUEIO</div>
                  <div className="font-bold text-zinc-200">{char.defense.block}</div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500">ESQUIVA</div>
                  <div className="font-bold text-zinc-200">{char.defense.dodge}</div>
                </div>
              </div>
            </div>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Proteção:</strong> {char.defense.protection}
            </p>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Resistências:</strong> {char.defense.resistances}
            </p>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Proficiências:</strong> {char.defense.proficiencies}
            </p>
          </>
        )}
      </div>

      {/* Bloco compacto específico do Armagedom (armazenado à parte de CharacterMock) */}
      <div
        className={`space-y-2 rounded-md border bg-[#18181b] p-3 text-xs ${editMode ? 'border-purple-500/50' : 'border-zinc-800'
          }`}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300">
            Armagedom • Técnica
          </span>
          {editMode && <span className="text-[10px] text-zinc-500">Manual</span>}
        </div>
        {editMode ? (
          <div className="space-y-2">
            <label className="block space-y-0.5">
              <span className={LABEL_CLASS}>Técnica Inata</span>
              <input
                type="text"
                value={extras.techniqueName}
                placeholder="Ex.: Infusão Metálica"
                onChange={(e) => updateExtras({ techniqueName: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>AB</span>
                <input
                  type="number"
                  value={extras.ab}
                  onChange={(e) => updateExtras({ ab: parseIntOrZero(e.target.value) })}
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>PB</span>
                <input
                  type="text"
                  value={extras.pb}
                  onChange={(e) => updateExtras({ pb: e.target.value })}
                  className={`${INPUT_CLASS} text-center`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>DT</span>
                <input
                  type="number"
                  value={extras.dt}
                  onChange={(e) => updateExtras({ dt: parseIntOrZero(e.target.value) })}
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>PI Atual</span>
                <input
                  type="number"
                  value={extras.piCurrent}
                  onChange={(e) => updateExtras({ piCurrent: parseIntOrZero(e.target.value) })}
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>PI Máx.</span>
                <input
                  type="number"
                  min={0}
                  value={extras.piMax}
                  onChange={(e) =>
                    updateExtras({ piMax: Math.max(0, parseIntOrZero(e.target.value)) })
                  }
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>RD Geral</span>
                <input
                  type="text"
                  value={extras.rdGlobal}
                  placeholder="0"
                  onChange={(e) => updateExtras({ rdGlobal: e.target.value })}
                  className={`${INPUT_CLASS} text-center`}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            {extras.techniqueName && (
              <p className="text-zinc-300">
                <strong className="text-zinc-400">Técnica:</strong> {extras.techniqueName}
              </p>
            )}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded border border-zinc-800 bg-zinc-950/80 py-1.5">
                <div className="text-[10px] text-zinc-500">AB / PB</div>
                <div className="font-bold text-white">
                  {extras.ab} / {extras.pb || '—'}
                </div>
              </div>
              <div className="rounded border border-zinc-800 bg-zinc-950/80 py-1.5">
                <div className="text-[10px] text-zinc-500">DT</div>
                <div className="font-bold text-purple-300">{extras.dt}</div>
              </div>
              <div className="rounded border border-zinc-800 bg-zinc-950/80 py-1.5">
                <div className="text-[10px] text-zinc-500">PI</div>
                <div className="font-bold text-white">
                  {extras.piCurrent}
                  {extras.piMax > 0 ? ` / ${extras.piMax}` : ''}
                </div>
              </div>
            </div>
            {extras.rdGlobal && (
              <p className="text-zinc-400">
                <strong className="text-zinc-200">RD Geral:</strong> {extras.rdGlobal}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );

  const skillQuery = skillFilter.trim().toLowerCase();
  const visibleSkills = char.skills
    .map((skill, index) => ({ skill, index }))
    .filter(({ skill }) => skill.name.toLowerCase().includes(skillQuery));

  const skills = (
    <div className="space-y-2">
      <datalist id="armagedom-training-bonuses">
        {TRAINING_PRESETS.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-300">Perícias</h2>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Filtrar..."
            className="w-28 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none sm:w-32"
          />
          {editMode && (
            <button
              type="button"
              onClick={addSkill}
              className="rounded border border-purple-500/80 bg-purple-600/20 px-2 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-600 hover:text-white"
            >
              + Nova
            </button>
          )}
        </div>
      </div>

      {editMode && (
        <div className="grid grid-cols-[18px_1fr_52px_48px_48px_22px] items-center gap-1.5 px-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
          <span title="Treinada">*</span>
          <span>Nome</span>
          <span className="text-center">Atr.</span>
          <span className="text-center">Treino</span>
          <span className="text-center">Outros</span>
          <span />
        </div>
      )}

      <div className="divide-y divide-zinc-800/80 text-xs">
        {visibleSkills.map(({ skill, index }) => {
          const total = getAttrValue(char.attributes, skill.attr) + skill.trainingBonus + skill.otherBonus;

          if (editMode) {
            return (
              <div
                key={index}
                className="grid grid-cols-[18px_1fr_52px_48px_48px_22px] items-center gap-1.5 py-1.5"
              >
                <input
                  type="checkbox"
                  checked={skill.trained}
                  onChange={(e) => updateSkill(index, { trained: e.target.checked })}
                  aria-label={`Marcar ${skill.name} como treinada`}
                  className="h-3.5 w-3.5 accent-purple-600"
                />
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) => updateSkill(index, { name: e.target.value })}
                  className="min-w-0 rounded border border-zinc-700 bg-zinc-950 px-1.5 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
                />
                <select
                  value={skill.attr}
                  onChange={(e) =>
                    updateSkill(index, {
                      attr: e.target.value as CharacterMock['skills'][number]['attr'],
                    })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-0.5 py-1 text-center text-[10px] font-semibold text-purple-300 focus:border-purple-500 focus:outline-none"
                >
                  {ATTR_KEYS.map(({ label }) => (
                    <option key={label} value={label} className="bg-[#18181b] text-white">
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  list="armagedom-training-bonuses"
                  value={skill.trainingBonus}
                  onChange={(e) =>
                    updateSkill(index, { trainingBonus: parseIntOrZero(e.target.value) })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-[11px] text-white focus:border-purple-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={skill.otherBonus}
                  onChange={(e) =>
                    updateSkill(index, { otherBonus: parseIntOrZero(e.target.value) })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-[11px] text-white focus:border-purple-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  aria-label={`Remover ${skill.name}`}
                  className="flex h-5 w-5 items-center justify-center rounded border border-zinc-800 text-xs text-zinc-500 hover:border-red-500/60 hover:text-red-400"
                >
                  ×
                </button>
              </div>
            );
          }

          return (
            <div
              key={index}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 py-1.5"
            >
              <div className="truncate font-medium text-zinc-100">
                {skill.name}
                {skill.trained && <span className="ml-1 text-purple-400">*</span>}
                <span className="ml-1.5 text-[10px] text-zinc-500">({skill.attr})</span>
              </div>
              <span className="rounded bg-zinc-950 px-1.5 py-0.5 font-mono text-purple-300">
                {total >= 0 ? `+${total}` : total}
              </span>
              <span className="w-7 text-center text-zinc-400">{skill.trainingBonus}</span>
              <span className="w-7 text-center text-zinc-400">{skill.otherBonus}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const filterBar = (placeholder: string, onNew: () => void, newLabel: string) => (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <input
        type="text"
        value={tabFilter}
        onChange={(e) => setTabFilter(e.target.value)}
        placeholder={placeholder}
        className="min-w-[180px] flex-1 border-b border-zinc-700 bg-transparent px-1 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
      />
      <button
        type="button"
        onClick={onNew}
        className="rounded border border-purple-500/80 bg-purple-600/20 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-600 hover:text-white"
      >
        {newLabel}
      </button>
    </div>
  );

  const query = tabFilter.trim().toLowerCase();

  const tabsContent: Record<SheetTab, React.ReactNode> = {
    combate: (
      <div className="space-y-2.5">
        {filterBar('Filtrar ataques', () => openModal('ataque'), 'Novo Ataque')}
        {char.attacks
          .filter((a) => a.name.toLowerCase().includes(query))
          .map((atk) =>
            editMode ? (
              <div
                key={atk.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex items-end gap-2">
                  <label className="min-w-0 flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Nome</span>
                    <input
                      type="text"
                      value={atk.name}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id ? { ...a, name: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-28 space-y-0.5">
                    <span className={LABEL_CLASS}>Dano</span>
                    <input
                      type="text"
                      value={atk.damage}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id ? { ...a, damage: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-20 space-y-0.5">
                    <span className={LABEL_CLASS}>Crítico</span>
                    <input
                      type="text"
                      value={atk.crit}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id ? { ...a, crit: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        attacks: prev.attacks.filter((a) => a.id !== atk.id),
                      }))
                    }
                    className="rounded border border-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </div>
                <label className="block space-y-0.5">
                  <span className={LABEL_CLASS}>Detalhes (**negrito** fica roxo)</span>
                  <textarea
                    rows={3}
                    value={atk.details}
                    onChange={(e) =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        attacks: prev.attacks.map((a) =>
                          a.id === atk.id ? { ...a, details: e.target.value } : a
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            ) : (
              <AccordionCard
                key={atk.id}
                title={atk.name}
                badges={[
                  { label: 'Dano', value: atk.damage },
                  { label: 'Crítico', value: atk.crit },
                ]}
              >
                <RichTextDescription text={atk.details} />
              </AccordionCard>
            )
          )}
      </div>
    ),
    habilidades: (
      <div className="space-y-2.5">
        {filterBar('Filtrar habilidades', () => openModal('habilidade'), 'Nova Habilidade')}
        {char.abilities
          .filter((h) => h.title.toLowerCase().includes(query))
          .map((hab) =>
            editMode ? (
              <div
                key={hab.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex items-end gap-2">
                  <label className="min-w-0 flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Título</span>
                    <input
                      type="text"
                      value={hab.title}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          abilities: prev.abilities.map((h) =>
                            h.id === hab.id ? { ...h, title: e.target.value } : h
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-48 space-y-0.5">
                    <span className={LABEL_CLASS}>Subtítulo / Nível</span>
                    <input
                      type="text"
                      value={hab.subtitle}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          abilities: prev.abilities.map((h) =>
                            h.id === hab.id ? { ...h, subtitle: e.target.value } : h
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        abilities: prev.abilities.filter((h) => h.id !== hab.id),
                      }))
                    }
                    className="rounded border border-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </div>
                <label className="block space-y-0.5">
                  <span className={LABEL_CLASS}>Descrição (**negrito** fica roxo)</span>
                  <textarea
                    rows={3}
                    value={hab.description}
                    onChange={(e) =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        abilities: prev.abilities.map((h) =>
                          h.id === hab.id ? { ...h, description: e.target.value } : h
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            ) : (
              <AccordionCard key={hab.id} title={hab.title} subtitle={hab.subtitle}>
                <RichTextDescription text={hab.description} />
              </AccordionCard>
            )
          )}
      </div>
    ),
    rituais: (
      <div className="space-y-2.5">
        {filterBar('Filtrar rituais', () => openModal('ritual'), 'Novo Ritual')}
        {char.rituals
          .filter((r) => r.title.toLowerCase().includes(query))
          .map((rit) =>
            editMode ? (
              <div
                key={rit.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex items-end gap-2">
                  <label className="min-w-0 flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Título</span>
                    <input
                      type="text"
                      value={rit.title}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          rituals: prev.rituals.map((r) =>
                            r.id === rit.id ? { ...r, title: e.target.value } : r
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-48 space-y-0.5">
                    <span className={LABEL_CLASS}>Subtítulo / DT / Custo</span>
                    <input
                      type="text"
                      value={rit.subtitle}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          rituals: prev.rituals.map((r) =>
                            r.id === rit.id ? { ...r, subtitle: e.target.value } : r
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        rituals: prev.rituals.filter((r) => r.id !== rit.id),
                      }))
                    }
                    className="rounded border border-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </div>
                <label className="block space-y-0.5">
                  <span className={LABEL_CLASS}>Descrição (**negrito** fica roxo)</span>
                  <textarea
                    rows={3}
                    value={rit.description}
                    onChange={(e) =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        rituals: prev.rituals.map((r) =>
                          r.id === rit.id ? { ...r, description: e.target.value } : r
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            ) : (
              <AccordionCard key={rit.id} title={rit.title} subtitle={rit.subtitle}>
                <RichTextDescription text={rit.description} />
              </AccordionCard>
            )
          )}
      </div>
    ),
    inventario: (
      <div className="space-y-2.5">
        {filterBar('Filtrar itens', () => openModal('item'), 'Novo Item')}
        {char.inventory
          .filter((item) => item.name.toLowerCase().includes(query))
          .map((item) =>
            editMode ? (
              <div
                key={item.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-1.5 pb-1.5 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={item.equipped}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          inventory: prev.inventory.map((i) =>
                            i.id === item.id ? { ...i, equipped: e.target.checked } : i
                          ),
                        }))
                      }
                      className="h-4 w-4 accent-purple-600"
                    />
                    Equip.
                  </label>
                  <label className="min-w-0 flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Nome</span>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          inventory: prev.inventory.map((i) =>
                            i.id === item.id ? { ...i, name: e.target.value } : i
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        inventory: prev.inventory.filter((i) => i.id !== item.id),
                      }))
                    }
                    className="rounded border border-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className={LABEL_CLASS}>Tags (ex.: Espaços, Categoria, RD)</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSheet((prev) => ({
                          ...prev,
                          inventory: prev.inventory.map((i) =>
                            i.id === item.id
                              ? { ...i, badges: [...i.badges, { label: 'Info', value: '-' }] }
                              : i
                          ),
                        }))
                      }
                      className="text-[11px] font-semibold text-purple-400 hover:text-purple-300"
                    >
                      + Tag
                    </button>
                  </div>
                  {item.badges.map((badge, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={badge.label}
                        placeholder="Rótulo"
                        onChange={(e) =>
                          updateActiveSheet((prev) => ({
                            ...prev,
                            inventory: prev.inventory.map((i) =>
                              i.id === item.id
                                ? {
                                  ...i,
                                  badges: i.badges.map((b, idx) =>
                                    idx === bIdx ? { ...b, label: e.target.value } : b
                                  ),
                                }
                                : i
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={badge.value}
                        placeholder="Valor"
                        onChange={(e) =>
                          updateActiveSheet((prev) => ({
                            ...prev,
                            inventory: prev.inventory.map((i) =>
                              i.id === item.id
                                ? {
                                  ...i,
                                  badges: i.badges.map((b, idx) =>
                                    idx === bIdx ? { ...b, value: e.target.value } : b
                                  ),
                                }
                                : i
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                      <button
                        type="button"
                        aria-label={`Remover tag ${badge.label}`}
                        onClick={() =>
                          updateActiveSheet((prev) => ({
                            ...prev,
                            inventory: prev.inventory.map((i) =>
                              i.id === item.id
                                ? { ...i, badges: i.badges.filter((_, idx) => idx !== bIdx) }
                                : i
                            ),
                          }))
                        }
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-zinc-800 text-zinc-500 hover:border-red-500/60 hover:text-red-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <label className="block space-y-0.5">
                  <span className={LABEL_CLASS}>Descrição (**negrito** fica roxo)</span>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        inventory: prev.inventory.map((i) =>
                          i.id === item.id ? { ...i, description: e.target.value } : i
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            ) : (
              <AccordionCard
                key={item.id}
                title={item.name}
                badges={item.badges}
                trailing={
                  <input
                    type="checkbox"
                    checked={item.equipped}
                    onChange={(e) =>
                      updateActiveSheet((prev) => ({
                        ...prev,
                        inventory: prev.inventory.map((i) =>
                          i.id === item.id ? { ...i, equipped: e.target.checked } : i
                        ),
                      }))
                    }
                    aria-label={`Equipar ${item.name}`}
                    className="h-4 w-4 accent-purple-600"
                  />
                }
              >
                <RichTextDescription text={item.description} />
              </AccordionCard>
            )
          )}
      </div>
    ),
    descricao: (
      <div className="space-y-3">
        {(
          [
            ['Anotações', 'notes'],
            ['Aparência', 'appearance'],
            ['Personalidade', 'personality'],
            ['Histórico', 'history'],
            ['Objetivo', 'goal'],
          ] as const
        ).map(([label, key]) => (
          <div key={key} className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">{label}</label>
            <textarea
              rows={3}
              value={char.description[key]}
              onChange={(e) =>
                updateActiveSheet((prev) => ({
                  ...prev,
                  description: { ...prev.description, [key]: e.target.value },
                }))
              }
              className={`w-full rounded-md border bg-[#18181b] p-2.5 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none ${editMode ? 'border-purple-500/40' : 'border-zinc-800'
                }`}
            />
          </div>
        ))}
      </div>
    ),
  };

  return (
    <>
      <SheetShell
        header={header}
        sidebar={sidebar}
        skills={skills}
        tabsContent={tabsContent}
        defaultTab={INITIAL_TAB}
      />

      <ModalShell
        open={modalOpen !== null}
        title={
          modalOpen === 'ataque'
            ? 'Novo Ataque'
            : modalOpen === 'habilidade'
              ? 'Nova Habilidade'
              : modalOpen === 'ritual'
                ? 'Novo Ritual'
                : 'Novo Item'
        }
        onClose={closeModal}
        onSubmit={handleCreateMockEntry}
      >
        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300">Nome*</label>
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
          />
        </div>

        {modalOpen === 'ataque' && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">Dano</label>
              <input
                type="text"
                value={draftDamage}
                placeholder="Ex.: 2d8 + FOR"
                onChange={(e) => setDraftDamage(e.target.value)}
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">Crítico</label>
              <input
                type="text"
                value={draftCrit}
                placeholder="Ex.: 19 / x2"
                onChange={(e) => setDraftCrit(e.target.value)}
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {(modalOpen === 'habilidade' || modalOpen === 'ritual') && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">
              {modalOpen === 'habilidade' ? 'Subtítulo / Nível (ex.: Alfa, N1, Beta)' : 'Subtítulo / DT / Custo'}
            </label>
            <input
              type="text"
              value={draftSubtitle}
              placeholder={
                modalOpen === 'habilidade'
                  ? 'Ex.: Habilidade de Nível 1 • Custo: 2 PE'
                  : `Ex.: DT ${extras.dt} • 3 PE`
              }
              onChange={(e) => setDraftSubtitle(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
        )}

        {modalOpen === 'item' && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">Espaços</label>
            <input
              type="text"
              value={draftSpaces}
              onChange={(e) => setDraftSpaces(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300">
            Descrição (use **negrito** para roxo)
          </label>
          <textarea
            rows={4}
            value={draftDesc}
            onChange={(e) => setDraftDesc(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
          />
        </div>
      </ModalShell>
    </>
  );
}

export default App;