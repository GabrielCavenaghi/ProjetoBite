import { useState } from 'react';
import type { CharacterMock } from '../../mocks/characterMock';
import { ATTR_KEYS, TRAINING_PRESETS } from '../../types/sheet';
import { getAttrValue, parseIntOrZero } from '../../utils/sheetHelpers';

interface SkillsPanelProps {
  skills: CharacterMock['skills'];
  attributes: CharacterMock['attributes'];
  editMode: boolean;
  onUpdateSkill: (
    index: number,
    patch: Partial<CharacterMock['skills'][number]>
  ) => void;
  onAddSkill: () => void;
  onRemoveSkill: (index: number) => void;
}

export function SkillsPanel({
  skills,
  attributes,
  editMode,
  onUpdateSkill,
  onAddSkill,
  onRemoveSkill,
}: SkillsPanelProps) {
  const [skillFilter, setSkillFilter] = useState('');

  const query = skillFilter.trim().toLowerCase();
  const visibleSkills = skills
    .map((skill, index) => ({ skill, index }))
    .filter(({ skill }) => skill.name.toLowerCase().includes(query));

  function handleAdd() {
    setSkillFilter('');
    onAddSkill();
  }

  return (
    <div className="space-y-2">
      <datalist id="armagedom-training-bonuses">
        {TRAINING_PRESETS.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-300">
          Perícias
        </h2>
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
              onClick={handleAdd}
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
          const total =
            getAttrValue(attributes, skill.attr) +
            skill.trainingBonus +
            skill.otherBonus;

          if (editMode) {
            return (
              <div
                key={index}
                className="grid grid-cols-[18px_1fr_52px_48px_48px_22px] items-center gap-1.5 py-1.5"
              >
                <input
                  type="checkbox"
                  checked={skill.trained}
                  onChange={(e) =>
                    onUpdateSkill(index, { trained: e.target.checked })
                  }
                  aria-label={`Marcar ${skill.name} como treinada`}
                  className="h-3.5 w-3.5 accent-purple-600"
                />
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) =>
                    onUpdateSkill(index, { name: e.target.value })
                  }
                  className="min-w-0 rounded border border-zinc-700 bg-zinc-950 px-1.5 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
                />
                <select
                  value={skill.attr}
                  onChange={(e) =>
                    onUpdateSkill(index, {
                      attr: e.target
                        .value as CharacterMock['skills'][number]['attr'],
                    })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-0.5 py-1 text-center text-[10px] font-semibold text-purple-300 focus:border-purple-500 focus:outline-none"
                >
                  {ATTR_KEYS.map(({ label }) => (
                    <option
                      key={label}
                      value={label}
                      className="bg-[#18181b] text-white"
                    >
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  list="armagedom-training-bonuses"
                  value={skill.trainingBonus}
                  onChange={(e) =>
                    onUpdateSkill(index, {
                      trainingBonus: parseIntOrZero(e.target.value),
                    })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-[11px] text-white focus:border-purple-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={skill.otherBonus}
                  onChange={(e) =>
                    onUpdateSkill(index, {
                      otherBonus: parseIntOrZero(e.target.value),
                    })
                  }
                  className="rounded border border-zinc-700 bg-zinc-950 px-1 py-1 text-center font-mono text-[11px] text-white focus:border-purple-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onRemoveSkill(index)}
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
                {skill.trained && (
                  <span className="ml-1 text-purple-400">*</span>
                )}
                <span className="ml-1.5 text-[10px] text-zinc-500">
                  ({skill.attr})
                </span>
              </div>
              <span className="rounded bg-zinc-950 px-1.5 py-0.5 font-mono text-purple-300">
                {total >= 0 ? `+${total}` : total}
              </span>
              <span className="w-7 text-center text-zinc-400">
                {skill.trainingBonus}
              </span>
              <span className="w-7 text-center text-zinc-400">
                {skill.otherBonus}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}