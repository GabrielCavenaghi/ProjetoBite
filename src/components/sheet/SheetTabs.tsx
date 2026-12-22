import { useState } from 'react';
import { INPUT_CLASS, LABEL_CLASS } from '../../types/sheet';
import { AccordionCard } from '../AccordionCard';
import { RichTextDescription } from '../RichTextDescription';
import type { CharacterMock, RitualVersion } from '../../mocks/characterMock';
import { formatCritLabel, parseCritConfig } from '../../utils/dice';

interface TabCommonProps {
  char: CharacterMock;
  editMode: boolean;
  onUpdateSheet: (updater: (prev: CharacterMock) => CharacterMock) => void;
}

interface FilterableTabProps extends TabCommonProps {
  onOpenNew: () => void;
}

function TabFilterBar({
  value,
  onChange,
  placeholder,
  onNew,
  newLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  onNew: () => void;
  newLabel: string;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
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
}

interface CombateTabProps extends FilterableTabProps {
  onRollAttack: (attack: CharacterMock['attacks'][number]) => void;
  onRollFree: (expression: string) => string | null;
}

export function CombateTab({
  char,
  editMode,
  onUpdateSheet,
  onOpenNew,
  onRollAttack,
  onRollFree,
}: CombateTabProps) {
  const [filter, setFilter] = useState('');
  const [freeFormula, setFreeFormula] = useState('');
  const [freeError, setFreeError] = useState<string | null>(null);
  const query = filter.trim().toLowerCase();

  function handleFreeRoll(e: React.FormEvent) {
    e.preventDefault();
    const err = onRollFree(freeFormula);
    setFreeError(err);
  }

  return (
    <div className="space-y-2.5">
      <TabFilterBar
        value={filter}
        onChange={setFilter}
        placeholder="Filtrar ataques"
        onNew={onOpenNew}
        newLabel="Novo Ataque"
      />

      {/* Barra de rolagem livre no topo da aba (estilo C.R.I.S.) */}
      <form onSubmit={handleFreeRoll} className="mb-3 space-y-1">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={freeFormula}
            onChange={(e) => {
              setFreeFormula(e.target.value);
              if (freeError) setFreeError(null);
            }}
            placeholder="Rolar dados (ex.: (8000d8+8000)*(2d4))"
            className="min-w-0 flex-1 border-b border-zinc-700 bg-transparent px-1 py-1.5 font-mono text-sm text-zinc-100 placeholder:font-sans placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-purple-500 hover:text-white"
          >
            Rolar
          </button>
        </div>
        {freeError && (
          <p className="text-[11px] font-medium text-red-400">{freeError}</p>
        )}
      </form>

      {char.attacks
        .filter((a) => a.name.toLowerCase().includes(query))
        .map((atk) => {
          const critCfg = parseCritConfig(
            atk.crit,
            atk.critMargin,
            atk.critMultiplier
          );

          if (editMode) {
            return (
              <div
                key={atk.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex flex-wrap items-end gap-2">
                  <label className="min-w-[160px] flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Nome</span>
                    <input
                      type="text"
                      value={atk.name}
                      onChange={(e) =>
                        onUpdateSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id ? { ...a, name: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-32 space-y-0.5">
                    <span className={LABEL_CLASS}>Teste de Ataque</span>
                    <input
                      type="text"
                      value={atk.attackFormula ?? '1d20'}
                      placeholder="Ex.: 1d20+10"
                      onChange={(e) =>
                        onUpdateSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id
                              ? { ...a, attackFormula: e.target.value }
                              : a
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </label>
                  <label className="w-36 space-y-0.5">
                    <span className={LABEL_CLASS}>Dano</span>
                    <input
                      type="text"
                      value={atk.damage}
                      placeholder="Ex.: 2d12+10"
                      onChange={(e) =>
                        onUpdateSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id
                              ? { ...a, damage: e.target.value }
                              : a
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </label>
                  <label className="w-20 space-y-0.5">
                    <span className={LABEL_CLASS}>Margem</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={critCfg.margin}
                      onChange={(e) => {
                        const nextMargin = Math.max(
                          1,
                          Number(e.target.value) || 20
                        );
                        onUpdateSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id
                              ? {
                                  ...a,
                                  critMargin: nextMargin,
                                  critMultiplier: critCfg.multiplier,
                                  crit: formatCritLabel({
                                    margin: nextMargin,
                                    multiplier: critCfg.multiplier,
                                  }),
                                }
                              : a
                          ),
                        }));
                      }}
                      className={`${INPUT_CLASS} text-center font-mono`}
                    />
                  </label>
                  <label className="w-20 space-y-0.5">
                    <span className={LABEL_CLASS}>Mult. Crít.</span>
                    <input
                      type="number"
                      min={1}
                      step="0.5"
                      value={critCfg.multiplier}
                      onChange={(e) => {
                        const nextMult = Math.max(
                          1,
                          Number(e.target.value) || 1
                        );
                        onUpdateSheet((prev) => ({
                          ...prev,
                          attacks: prev.attacks.map((a) =>
                            a.id === atk.id
                              ? {
                                  ...a,
                                  critMargin: critCfg.margin,
                                  critMultiplier: nextMult,
                                  crit: formatCritLabel({
                                    margin: critCfg.margin,
                                    multiplier: nextMult,
                                  }),
                                }
                              : a
                          ),
                        }));
                      }}
                      className={`${INPUT_CLASS} text-center font-mono`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSheet((prev) => ({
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
                  <span className={LABEL_CLASS}>
                    Detalhes (**negrito** fica roxo)
                  </span>
                  <textarea
                    rows={3}
                    value={atk.details}
                    onChange={(e) =>
                      onUpdateSheet((prev) => ({
                        ...prev,
                        attacks: prev.attacks.map((a) =>
                          a.id === atk.id
                            ? { ...a, details: e.target.value }
                            : a
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            );
          }

          return (
            <AccordionCard
              key={atk.id}
              title={atk.name}
              badges={[
                { label: 'Dano', value: atk.damage },
                { label: 'Crítico', value: formatCritLabel(critCfg) },
              ]}
              trailing={
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRollAttack(atk);
                  }}
                  className="rounded border border-purple-500/80 bg-purple-600/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200 transition-colors hover:bg-purple-600 hover:text-white"
                >
                  Rolar
                </button>
              }
            >
              <RichTextDescription text={atk.details} />
            </AccordionCard>
          );
        })}
    </div>
  );
}

export function HabilidadesTab({
  char,
  editMode,
  onUpdateSheet,
  onOpenNew,
}: FilterableTabProps) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();

  return (
    <div className="space-y-2.5">
      <TabFilterBar
        value={filter}
        onChange={setFilter}
        placeholder="Filtrar habilidades"
        onNew={onOpenNew}
        newLabel="Nova Habilidade"
      />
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
                      onUpdateSheet((prev) => ({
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
                      onUpdateSheet((prev) => ({
                        ...prev,
                        abilities: prev.abilities.map((h) =>
                          h.id === hab.id
                            ? { ...h, subtitle: e.target.value }
                            : h
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSheet((prev) => ({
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
                <span className={LABEL_CLASS}>
                  Descrição (**negrito** fica roxo)
                </span>
                <textarea
                  rows={3}
                  value={hab.description}
                  onChange={(e) =>
                    onUpdateSheet((prev) => ({
                      ...prev,
                      abilities: prev.abilities.map((h) =>
                        h.id === hab.id
                          ? { ...h, description: e.target.value }
                          : h
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>
          ) : (
            <AccordionCard
              key={hab.id}
              title={hab.title}
              subtitle={hab.subtitle}
            >
              <RichTextDescription text={hab.description} />
            </AccordionCard>
          )
        )}
    </div>
  );
}

interface RituaisTabProps extends FilterableTabProps {
  onRollRitual: (ritualTitle: string, version: RitualVersion) => void;
}

function getRitualVersions(
  ritual: CharacterMock['rituals'][number]
): RitualVersion[] {
  if (ritual.versions && ritual.versions.length > 0) return ritual.versions;
  return [{ id: `${ritual.id}-v1`, label: 'Base', formula: '' }];
}

export function RituaisTab({
  char,
  editMode,
  onUpdateSheet,
  onOpenNew,
  onRollRitual,
}: RituaisTabProps) {
  const [filter, setFilter] = useState('');
  const [expandedExtras, setExpandedExtras] = useState<Record<string, boolean>>(
    {}
  );
  const query = filter.trim().toLowerCase();

  function updateVersions(
    ritualId: string,
    updater: (versions: RitualVersion[]) => RitualVersion[]
  ) {
    onUpdateSheet((prev) => ({
      ...prev,
      rituals: prev.rituals.map((r) => {
        if (r.id !== ritualId) return r;
        const base = getRitualVersions(r);
        return { ...r, versions: updater(base) };
      }),
    }));
  }

  function handleAddVersion(ritualId: string) {
    updateVersions(ritualId, (prev) => [
      ...prev,
      {
        id: `ver-${Date.now()}-${prev.length + 1}`,
        label: `Versão ${prev.length + 1}`,
        formula: '',
      },
    ]);
    setExpandedExtras((prev) => ({ ...prev, [ritualId]: true }));
  }

  return (
    <div className="space-y-2.5">
      <TabFilterBar
        value={filter}
        onChange={setFilter}
        placeholder="Filtrar rituais"
        onNew={onOpenNew}
        newLabel="Novo Ritual"
      />
      {char.rituals
        .filter((r) => r.title.toLowerCase().includes(query))
        .map((rit) => {
          const versions = getRitualVersions(rit);
          const primaryVersion = versions[0];
          const extraVersions = versions.slice(1);

          if (editMode) {
            const isOpen = expandedExtras[rit.id] ?? false;

            return (
              <div
                key={rit.id}
                className="space-y-2 rounded-md border border-purple-500/40 bg-[#18181b] p-3"
              >
                <div className="flex flex-wrap items-end gap-2">
                  <label className="min-w-[160px] flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>Título</span>
                    <input
                      type="text"
                      value={rit.title}
                      onChange={(e) =>
                        onUpdateSheet((prev) => ({
                          ...prev,
                          rituals: prev.rituals.map((r) =>
                            r.id === rit.id
                              ? { ...r, title: e.target.value }
                              : r
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="w-44 space-y-0.5">
                    <span className={LABEL_CLASS}>Subtítulo / DT / Custo</span>
                    <input
                      type="text"
                      value={rit.subtitle}
                      onChange={(e) =>
                        onUpdateSheet((prev) => ({
                          ...prev,
                          rituals: prev.rituals.map((r) =>
                            r.id === rit.id
                              ? { ...r, subtitle: e.target.value }
                              : r
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSheet((prev) => ({
                        ...prev,
                        rituals: prev.rituals.filter((r) => r.id !== rit.id),
                      }))
                    }
                    className="rounded border border-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </div>

                {/* Versão 1 sempre visível + botão + para adicionar versões */}
                <div className="flex items-end gap-2 rounded border border-zinc-800 bg-zinc-950/60 p-2">
                  <label className="w-32 space-y-0.5">
                    <span className={LABEL_CLASS}>Versão 1</span>
                    <input
                      type="text"
                      value={primaryVersion.label}
                      placeholder="Base"
                      onChange={(e) =>
                        updateVersions(rit.id, (list) =>
                          list.map((v, i) =>
                            i === 0 ? { ...v, label: e.target.value } : v
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="min-w-0 flex-1 space-y-0.5">
                    <span className={LABEL_CLASS}>
                      Fórmula de dados (sem crítico)
                    </span>
                    <input
                      type="text"
                      value={primaryVersion.formula}
                      placeholder="Ex.: 10d8 + 10"
                      onChange={(e) =>
                        updateVersions(rit.id, (list) =>
                          list.map((v, i) =>
                            i === 0 ? { ...v, formula: e.target.value } : v
                          )
                        )
                      }
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddVersion(rit.id)}
                    title="Adicionar nova versão do ritual"
                    className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded border border-purple-500/80 bg-purple-600/20 text-base font-bold text-purple-200 hover:bg-purple-600 hover:text-white"
                  >
                    +
                  </button>
                </div>

                {/* Versões extras recolhidas em dropdown */}
                {extraVersions.length > 0 && (
                  <div className="rounded border border-zinc-800 bg-zinc-950/40 px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedExtras((prev) => ({
                          ...prev,
                          [rit.id]: !isOpen,
                        }))
                      }
                      className="flex w-full items-center justify-between text-[11px] font-semibold text-purple-300 hover:text-purple-200"
                    >
                      <span>
                        Versões adicionais ({extraVersions.length})
                      </span>
                      <span>{isOpen ? '▲' : '▼'}</span>
                    </button>

                    {isOpen && (
                      <div className="mt-2 space-y-2 border-t border-zinc-800 pt-2">
                        {extraVersions.map((ver, extraIdx) => {
                          const realIdx = extraIdx + 1;
                          return (
                            <div
                              key={ver.id}
                              className="flex items-end gap-2"
                            >
                              <label className="w-32 space-y-0.5">
                                <span className={LABEL_CLASS}>
                                  Rótulo
                                </span>
                                <input
                                  type="text"
                                  value={ver.label}
                                  placeholder="Ex.: Discente"
                                  onChange={(e) =>
                                    updateVersions(rit.id, (list) =>
                                      list.map((v, i) =>
                                        i === realIdx
                                          ? { ...v, label: e.target.value }
                                          : v
                                      )
                                    )
                                  }
                                  className={INPUT_CLASS}
                                />
                              </label>
                              <label className="min-w-0 flex-1 space-y-0.5">
                                <span className={LABEL_CLASS}>Fórmula</span>
                                <input
                                  type="text"
                                  value={ver.formula}
                                  placeholder="Ex.: 20d10 + 20"
                                  onChange={(e) =>
                                    updateVersions(rit.id, (list) =>
                                      list.map((v, i) =>
                                        i === realIdx
                                          ? { ...v, formula: e.target.value }
                                          : v
                                      )
                                    )
                                  }
                                  className={`${INPUT_CLASS} font-mono`}
                                />
                              </label>
                              <button
                                type="button"
                                aria-label={`Remover ${ver.label}`}
                                onClick={() =>
                                  updateVersions(rit.id, (list) =>
                                    list.filter((_, i) => i !== realIdx)
                                  )
                                }
                                className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded border border-zinc-800 text-zinc-500 hover:border-red-500/60 hover:text-red-400"
                              >
                                ×
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <label className="block space-y-0.5">
                  <span className={LABEL_CLASS}>
                    Descrição (**negrito** fica roxo)
                  </span>
                  <textarea
                    rows={3}
                    value={rit.description}
                    onChange={(e) =>
                      onUpdateSheet((prev) => ({
                        ...prev,
                        rituals: prev.rituals.map((r) =>
                          r.id === rit.id
                            ? { ...r, description: e.target.value }
                            : r
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            );
          }

          return (
            <AccordionCard
              key={rit.id}
              title={rit.title}
              subtitle={rit.subtitle}
              badges={
                primaryVersion.formula.trim()
                  ? [
                      {
                        label: primaryVersion.label || 'Base',
                        value: primaryVersion.formula,
                      },
                    ]
                  : undefined
              }
              trailing={
                primaryVersion.formula.trim() ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRollRitual(rit.title, primaryVersion);
                    }}
                    className="rounded border border-purple-500/80 bg-purple-600/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200 transition-colors hover:bg-purple-600 hover:text-white"
                  >
                    Rolar
                  </button>
                ) : undefined
              }
            >
              <RichTextDescription text={rit.description} />

              {extraVersions.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-zinc-800 pt-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Versões adicionais
                  </div>
                  {extraVersions.map((ver) => (
                    <div
                      key={ver.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-zinc-200">
                          {ver.label}
                        </span>
                        <span className="ml-2 font-mono text-xs text-purple-300">
                          {ver.formula || 'Sem fórmula'}
                        </span>
                      </div>
                      {ver.formula.trim() && (
                        <button
                          type="button"
                          onClick={() => onRollRitual(rit.title, ver)}
                          className="rounded border border-purple-500/70 bg-purple-600/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-purple-200 hover:bg-purple-600 hover:text-white"
                        >
                          Rolar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </AccordionCard>
          );
        })}
    </div>
  );
}

export function InventarioTab({
  char,
  editMode,
  onUpdateSheet,
  onOpenNew,
}: FilterableTabProps) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();

  function updateItem(
    itemId: string,
    updater: (
      item: CharacterMock['inventory'][number]
    ) => CharacterMock['inventory'][number]
  ) {
    onUpdateSheet((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === itemId ? updater(i) : i)),
    }));
  }

  return (
    <div className="space-y-2.5">
      <TabFilterBar
        value={filter}
        onChange={setFilter}
        placeholder="Filtrar itens"
        onNew={onOpenNew}
        newLabel="Novo Item"
      />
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
                      updateItem(item.id, (i) => ({
                        ...i,
                        equipped: e.target.checked,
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
                      updateItem(item.id, (i) => ({
                        ...i,
                        name: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSheet((prev) => ({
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
                  <span className={LABEL_CLASS}>
                    Tags (ex.: Espaços, Categoria, RD)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(item.id, (i) => ({
                        ...i,
                        badges: [...i.badges, { label: 'Info', value: '-' }],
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
                        updateItem(item.id, (i) => ({
                          ...i,
                          badges: i.badges.map((b, idx) =>
                            idx === bIdx ? { ...b, label: e.target.value } : b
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
                        updateItem(item.id, (i) => ({
                          ...i,
                          badges: i.badges.map((b, idx) =>
                            idx === bIdx ? { ...b, value: e.target.value } : b
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      aria-label={`Remover tag ${badge.label}`}
                      onClick={() =>
                        updateItem(item.id, (i) => ({
                          ...i,
                          badges: i.badges.filter((_, idx) => idx !== bIdx),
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
                <span className={LABEL_CLASS}>
                  Descrição (**negrito** fica roxo)
                </span>
                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, (i) => ({
                      ...i,
                      description: e.target.value,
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
                    updateItem(item.id, (i) => ({
                      ...i,
                      equipped: e.target.checked,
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
  );
}

const DESCRIPTION_FIELDS = [
  ['Anotações', 'notes'],
  ['Aparência', 'appearance'],
  ['Personalidade', 'personality'],
  ['Histórico', 'history'],
  ['Objetivo', 'goal'],
] as const;

export function DescricaoTab({ char, editMode, onUpdateSheet }: TabCommonProps) {
  return (
    <div className="space-y-3">
      {DESCRIPTION_FIELDS.map(([label, key]) => (
        <div key={key} className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300">{label}</label>
          <textarea
            rows={3}
            value={char.description[key]}
            onChange={(e) =>
              onUpdateSheet((prev) => ({
                ...prev,
                description: { ...prev.description, [key]: e.target.value },
              }))
            }
            className={`w-full rounded-md border bg-[#18181b] p-2.5 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none ${
              editMode ? 'border-purple-500/40' : 'border-zinc-800'
            }`}
          />
        </div>
      ))}
    </div>
  );
}