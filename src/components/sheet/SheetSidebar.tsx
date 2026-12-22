import type { CharacterMock } from '../../mocks/characterMock';
import {
  ATTR_KEYS,
  INPUT_CLASS,
  LABEL_CLASS,
  NEX_OPTIONS,
  type ArmagedomExtras,
} from '../../types/sheet';
import { formatNex, parseIntOrZero } from '../../utils/sheetHelpers';
import { AttributeWheel, type AttributeKey } from '../AttributeWheel';
import { ResourceBar } from './ResourceBar';

interface SheetSidebarProps {
  char: CharacterMock;
  extras: ArmagedomExtras;
  editMode: boolean;
  onChangeAttribute: (key: AttributeKey, nextValue: number) => void;
  onUpdateSheet: (updater: (prev: CharacterMock) => CharacterMock) => void;
  onUpdateExtras: (patch: Partial<ArmagedomExtras>) => void;
  onAdjustBar: (key: keyof CharacterMock['bars'], delta: number) => void;
  onSetBarValue: (
    key: keyof CharacterMock['bars'],
    field: 'current' | 'max',
    value: number
  ) => void;
}

export function SheetSidebar({
  char,
  extras,
  editMode,
  onChangeAttribute,
  onUpdateSheet,
  onUpdateExtras,
  onAdjustBar,
  onSetBarValue,
}: SheetSidebarProps) {
  const nexChoices = NEX_OPTIONS.includes(char.nex)
    ? NEX_OPTIONS
    : [...NEX_OPTIONS, char.nex].sort((a, b) => a - b);

  const cardBorder = editMode ? 'border-purple-500/50' : 'border-zinc-800';

  return (
    <>
      <div className={`rounded-md border bg-[#18181b] p-3 ${cardBorder}`}>
        <AttributeWheel values={char.attributes} onChange={onChangeAttribute} />
        {editMode && (
          <div className="mt-2 grid grid-cols-5 gap-1.5 border-t border-zinc-800 pt-2.5">
            {ATTR_KEYS.map(({ key, label }) => (
              <label key={key} className="space-y-0.5 text-center">
                <span className="block text-[10px] font-bold text-purple-400">
                  {label}
                </span>
                <input
                  type="number"
                  value={char.attributes[key]}
                  onChange={(e) =>
                    onChangeAttribute(key, parseIntOrZero(e.target.value))
                  }
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-xs text-white focus:border-purple-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-3 gap-2 rounded-md border bg-[#18181b] p-2.5 text-center text-xs ${cardBorder}`}
      >
        {editMode ? (
          <>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>NEX</span>
              <select
                value={char.nex}
                onChange={(e) =>
                  onUpdateSheet((prev) => ({
                    ...prev,
                    nex: Number(e.target.value),
                  }))
                }
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center text-[11px] font-bold text-white focus:border-purple-500 focus:outline-none"
              >
                {nexChoices.map((value) => (
                  <option
                    key={value}
                    value={value}
                    className="bg-[#18181b] text-white"
                  >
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
                  onUpdateSheet((prev) => ({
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
                  onUpdateSheet((prev) => ({
                    ...prev,
                    movement: e.target.value,
                  }))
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
        className={`space-y-2.5 rounded-md border bg-[#18181b] p-3 ${cardBorder}`}
      >
        <ResourceBar
          label="Vida"
          current={char.bars.pv.current}
          max={char.bars.pv.max}
          colorClass="bg-red-700"
          editMode={editMode}
          onAdjust={(d) => onAdjustBar('pv', d)}
          onSetCurrent={(v) => onSetBarValue('pv', 'current', v)}
          onSetMax={(v) => onSetBarValue('pv', 'max', v)}
        />
        <ResourceBar
          label="Sanidade"
          current={char.bars.san.current}
          max={char.bars.san.max}
          colorClass="bg-indigo-600"
          editMode={editMode}
          onAdjust={(d) => onAdjustBar('san', d)}
          onSetCurrent={(v) => onSetBarValue('san', 'current', v)}
          onSetMax={(v) => onSetBarValue('san', 'max', v)}
        />
        <ResourceBar
          label="Esforço"
          current={char.bars.pe.current}
          max={char.bars.pe.max}
          colorClass="bg-amber-600"
          editMode={editMode}
          onAdjust={(d) => onAdjustBar('pe', d)}
          onSetCurrent={(v) => onSetBarValue('pe', 'current', v)}
          onSetMax={(v) => onSetBarValue('pe', 'max', v)}
        />
      </div>

      <div
        className={`space-y-2 rounded-md border bg-[#18181b] p-3 text-xs ${cardBorder}`}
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
                    onUpdateSheet((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        total: parseIntOrZero(e.target.value),
                      },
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
                    onUpdateSheet((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        block: parseIntOrZero(e.target.value),
                      },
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
                    onUpdateSheet((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        dodge: parseIntOrZero(e.target.value),
                      },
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
                  onUpdateSheet((prev) => ({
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
                  onUpdateSheet((prev) => ({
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
                  onUpdateSheet((prev) => ({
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
                <div className="text-2xl font-extrabold text-white">
                  {char.defense.total}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                  Defesa
                </div>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-[10px] text-zinc-500">BLOQUEIO</div>
                  <div className="font-bold text-zinc-200">
                    {char.defense.block}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500">ESQUIVA</div>
                  <div className="font-bold text-zinc-200">
                    {char.defense.dodge}
                  </div>
                </div>
              </div>
            </div>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Proteção:</strong>{' '}
              {char.defense.protection}
            </p>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Resistências:</strong>{' '}
              {char.defense.resistances}
            </p>
            <p className="text-zinc-400">
              <strong className="text-zinc-200">Proficiências:</strong>{' '}
              {char.defense.proficiencies}
            </p>
          </>
        )}
      </div>

      <div
        className={`space-y-2 rounded-md border bg-[#18181b] p-3 text-xs ${cardBorder}`}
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
                placeholder="Ex.: Manipulação de Lodo"
                onChange={(e) =>
                  onUpdateExtras({ techniqueName: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>AB</span>
                <input
                  type="number"
                  value={extras.ab}
                  onChange={(e) =>
                    onUpdateExtras({ ab: parseIntOrZero(e.target.value) })
                  }
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>PB</span>
                <input
                  type="text"
                  value={extras.pb}
                  onChange={(e) => onUpdateExtras({ pb: e.target.value })}
                  className={`${INPUT_CLASS} text-center`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>DT</span>
                <input
                  type="number"
                  value={extras.dt}
                  onChange={(e) =>
                    onUpdateExtras({ dt: parseIntOrZero(e.target.value) })
                  }
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>EXTRA Atual</span>
                <input
                  type="number"
                  value={extras.extraCurrent}
                  onChange={(e) =>
                    onUpdateExtras({
                      extraCurrent: parseIntOrZero(e.target.value),
                    })
                  }
                  className={`${INPUT_CLASS} text-center font-mono`}
                />
              </label>
              <label className="space-y-0.5">
                <span className={LABEL_CLASS}>EXTRA Máx.</span>
                <input
                  type="number"
                  min={0}
                  value={extras.extraMax}
                  onChange={(e) =>
                    onUpdateExtras({
                      extraMax: Math.max(0, parseIntOrZero(e.target.value)),
                    })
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
                  onChange={(e) => onUpdateExtras({ rdGlobal: e.target.value })}
                  className={`${INPUT_CLASS} text-center`}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            {extras.techniqueName && (
              <p className="text-zinc-300">
                <strong className="text-zinc-400">Técnica:</strong>{' '}
                {extras.techniqueName}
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
                <div className="text-[10px] text-zinc-500">EXTRA</div>
                <div className="font-bold text-white">
                  {extras.extraCurrent}
                  {extras.extraMax > 0 ? ` / ${extras.extraMax}` : ''}
                </div>
              </div>
            </div>
            {extras.rdGlobal && (
              <p className="text-zinc-400">
                <strong className="text-zinc-200">RD Geral:</strong>{' '}
                {extras.rdGlobal}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}