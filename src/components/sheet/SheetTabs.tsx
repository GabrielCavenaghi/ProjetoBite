import { useState } from 'react';
import type { CharacterMock } from '../../mocks/characterMock';
import { INPUT_CLASS, LABEL_CLASS } from '../../types/sheet';
import { AccordionCard } from '../AccordionCard';
import { RichTextDescription } from '../RichTextDescription';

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

export function CombateTab({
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
        placeholder="Filtrar ataques"
        onNew={onOpenNew}
        newLabel="Novo Ataque"
      />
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
                <label className="w-28 space-y-0.5">
                  <span className={LABEL_CLASS}>Dano</span>
                  <input
                    type="text"
                    value={atk.damage}
                    onChange={(e) =>
                      onUpdateSheet((prev) => ({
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
                      onUpdateSheet((prev) => ({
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

export function RituaisTab({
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
        placeholder="Filtrar rituais"
        onNew={onOpenNew}
        newLabel="Novo Ritual"
      />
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
                      onUpdateSheet((prev) => ({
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
          ) : (
            <AccordionCard
              key={rit.id}
              title={rit.title}
              subtitle={rit.subtitle}
            >
              <RichTextDescription text={rit.description} />
            </AccordionCard>
          )
        )}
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