import { useState } from 'react';
import { AccordionCard } from './components/AccordionCard';
import { ModalShell } from './components/ModalShell';
import { RichTextDescription } from './components/RichTextDescription';
import { SheetShell, type SheetTab } from './components/SheetShell';
import { CHARACTER_MOCK, INITIAL_TAB, type CharacterMock } from './mocks/characterMock';
import { AttributeWheel, type AttributeKey } from './components/AttributeWheel';


function ResourceBar({
  label,
  current,
  max,
  colorClass,
  onAdjust,
}: {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  onAdjust: (delta: number) => void;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
        <span>{label}</span>
        <span>
          {current} / {max}
        </span>
      </div>
      <div className="relative flex h-6 items-center overflow-hidden rounded border border-zinc-800 bg-zinc-950">
        <div
          className={`h-full transition-all ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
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
  const [char, setChar] = useState<CharacterMock>(CHARACTER_MOCK);
  const [skillFilter, setSkillFilter] = useState('');
  const [tabFilter, setTabFilter] = useState('');
  const [equippedMap, setEquippedMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CHARACTER_MOCK.inventory.map((i) => [i.id, i.equipped]))
  );
  const [modalOpen, setModalOpen] = useState<null | 'habilidade' | 'ataque' | 'ritual' | 'item'>(
    null
  );
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDesc, setDraftDesc] = useState('');

  function adjustBar(key: keyof CharacterMock['bars'], delta: number) {
    setChar((prev) => {
      const bar = prev.bars[key];
      const nextCurrent = Math.max(0, Math.min(bar.max, bar.current + delta));
      return {
        ...prev,
        bars: { ...prev.bars, [key]: { ...bar, current: nextCurrent } },
      };
    });
  }

  function handleAttributeChange(key: AttributeKey, nextValue: number) {
    setChar((prev) => ({
      ...prev,
      attributes: { ...prev.attributes, [key]: nextValue },
    }));
  }

  function handleCreateMockEntry() {
    const title = draftTitle.trim();
    if (!title || !modalOpen) return;
    const desc = draftDesc.trim() || 'Sem descrição.';

    if (modalOpen === 'habilidade') {
      setChar((prev) => ({
        ...prev,
        abilities: [
          ...prev.abilities,
          { id: `hab-${Date.now()}`, title, subtitle: 'Personalizada', description: desc },
        ],
      }));
    } else if (modalOpen === 'ritual') {
      setChar((prev) => ({
        ...prev,
        rituals: [
          ...prev.rituals,
          { id: `rit-${Date.now()}`, title, subtitle: 'DT 18', description: desc },
        ],
      }));
    } else if (modalOpen === 'ataque') {
      setChar((prev) => ({
        ...prev,
        attacks: [
          ...prev.attacks,
          { id: `atk-${Date.now()}`, name: title, damage: '1d8', crit: 'x2', description: desc } as never,
        ],
      }));
    } else if (modalOpen === 'item') {
      const id = `inv-${Date.now()}`;
      setChar((prev) => ({
        ...prev,
        inventory: [
          ...prev.inventory,
          {
            id,
            name: title,
            equipped: false,
            badges: [{ label: 'Espaços', value: '1' }],
            description: desc,
          },
        ],
      }));
      setEquippedMap((prev) => ({ ...prev, [id]: false }));
    }

    setDraftTitle('');
    setDraftDesc('');
    setModalOpen(null);
  }

  const header = (
    <div className="flex w-full max-w-none flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded border border-purple-500/50 bg-zinc-900 text-xs font-bold text-purple-300">
          {char.name.slice(0, 2).toUpperCase()}
        </div>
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
      </div>

      <span className="rounded border border-purple-500/60 bg-purple-950/40 px-3 py-1.5 text-xs font-semibold text-purple-200">
        Grau {char.grau} • NEX {char.nex}%
      </span>
    </div>
  );

  const sidebar = (
    <>
    <div className="rounded-md border border-zinc-800 bg-[#18181b] p-3">
      <AttributeWheel values={char.attributes} onChange={handleAttributeChange} />
    </div>
      <div className="grid grid-cols-3 gap-2 rounded-md border border-zinc-800 bg-[#18181b] p-2.5 text-center text-xs">
        <div>
          <div className="text-[10px] text-zinc-500">NEX</div>
          <div className="font-bold text-white">{char.nex}%</div>
        </div>
        <div>
          <div className="text-[10px] text-zinc-500">LP / PE</div>
          <div className="font-bold text-white">{char.pePerTurn}</div>
        </div>
        <div>
          <div className="text-[10px] text-zinc-500">DESLOC.</div>
          <div className="font-bold text-white">{char.movement}</div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-md border border-zinc-800 bg-[#18181b] p-3">
        <ResourceBar
          label="Vida"
          current={char.bars.pv.current}
          max={char.bars.pv.max}
          colorClass="bg-red-700"
          onAdjust={(d) => adjustBar('pv', d)}
        />
        <ResourceBar
          label="Sanidade"
          current={char.bars.san.current}
          max={char.bars.san.max}
          colorClass="bg-indigo-600"
          onAdjust={(d) => adjustBar('san', d)}
        />
        <ResourceBar
          label="Esforço"
          current={char.bars.pe.current}
          max={char.bars.pe.max}
          colorClass="bg-amber-600"
          onAdjust={(d) => adjustBar('pe', d)}
        />
      </div>

      <div className="space-y-2 rounded-md border border-zinc-800 bg-[#18181b] p-3 text-xs">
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
      </div>
    </>
  );

  const filteredSkills = char.skills.filter((s) =>
    s.name.toLowerCase().includes(skillFilter.trim().toLowerCase())
  );

  const skills = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-300">Perícias</h2>
        <input
          type="text"
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          placeholder="Filtrar..."
          className="w-36 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none"
        />
      </div>

      <div className="divide-y divide-zinc-800/80 text-xs">
        {filteredSkills.map((skill) => {
          const attrValue =
            skill.attr === 'FOR'
              ? char.attributes.forca
              : skill.attr === 'AGI'
                ? char.attributes.agilidade
                : skill.attr === 'VIG'
                  ? char.attributes.vigor
                  : skill.attr === 'INT'
                    ? char.attributes.intelecto
                    : char.attributes.presenca;
          const total = attrValue + skill.trainingBonus + skill.otherBonus;

          return (
            <div
              key={skill.name}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 py-1.5"
            >
              <div className="truncate font-medium text-zinc-100">
                {skill.name}
                {skill.trained && <span className="ml-1 text-purple-400">*</span>}
                <span className="ml-1.5 text-[10px] text-zinc-500">({skill.attr})</span>
              </div>
              <span className="rounded bg-zinc-950 px-1.5 py-0.5 font-mono text-purple-300">
                +{total}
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
        {filterBar('Filtrar ataques', () => setModalOpen('ataque'), 'Novo Ataque')}
        {char.attacks
          .filter((a) => a.name.toLowerCase().includes(query))
          .map((atk) => (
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
          ))}
      </div>
    ),
    habilidades: (
      <div className="space-y-2.5">
        {filterBar('Filtrar habilidades', () => setModalOpen('habilidade'), 'Nova Habilidade')}
        {char.abilities
          .filter((h) => h.title.toLowerCase().includes(query))
          .map((hab) => (
            <AccordionCard key={hab.id} title={hab.title} subtitle={hab.subtitle}>
              <RichTextDescription text={hab.description} />
            </AccordionCard>
          ))}
      </div>
    ),
    rituais: (
      <div className="space-y-2.5">
        {filterBar('Filtrar rituais', () => setModalOpen('ritual'), 'Novo Ritual')}
        {char.rituals
          .filter((r) => r.title.toLowerCase().includes(query))
          .map((rit) => (
            <AccordionCard key={rit.id} title={rit.title} subtitle={rit.subtitle}>
              <RichTextDescription text={rit.description} />
            </AccordionCard>
          ))}
      </div>
    ),
    inventario: (
      <div className="space-y-2.5">
        {filterBar('Filtrar itens', () => setModalOpen('item'), 'Novo Item')}
        {char.inventory
          .filter((item) => item.name.toLowerCase().includes(query))
          .map((item) => (
            <AccordionCard
              key={item.id}
              title={item.name}
              badges={item.badges}
              trailing={
                <input
                  type="checkbox"
                  checked={Boolean(equippedMap[item.id])}
                  onChange={(e) =>
                    setEquippedMap((prev) => ({ ...prev, [item.id]: e.target.checked }))
                  }
                  aria-label={`Equipar ${item.name}`}
                  className="h-4 w-4 accent-purple-600"
                />
              }
            >
              <RichTextDescription text={item.description} />
            </AccordionCard>
          ))}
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
                setChar((prev) => ({
                  ...prev,
                  description: { ...prev.description, [key]: e.target.value },
                }))
              }
              className="w-full rounded-md border border-zinc-800 bg-[#18181b] p-2.5 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none"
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
        onClose={() => setModalOpen(null)}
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