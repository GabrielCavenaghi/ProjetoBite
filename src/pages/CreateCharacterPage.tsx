import { useMemo, useState } from 'react';
import { AccordionCard } from '../components/AccordionCard';
import { AttributeWheel, type AttributeKey } from '../components/AttributeWheel';
import { createManualSheetDraft } from '../engine/armagedomSheet';
import type { SheetManualDraft } from '../engine/types';

type StepId = 'atributos' | 'origem' | 'classe' | 'final';

const STEPS: { id: StepId; label: string }[] = [
  { id: 'atributos', label: 'Atributos' },
  { id: 'origem', label: 'Origem' },
  { id: 'classe', label: 'Classe' },
  { id: 'final', label: 'Toques Finais' },
];

const NEX_OPTIONS: number[] = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50,
  55, 60, 65, 70, 75, 80, 85, 90, 95,
  99,
  99.1, 99.2, 99.3, 99.4, 99.5, 99.6, 99.7, 99.8, 99.9,
  99.99,
];

function formatNex(value: number): string {
  return `${String(value).replace('.', ',')}%`;
}

const ORIGINS = [
  {
    name: 'Religioso',
    summary: 'Formação litúrgica e foco em fé, disciplina ou rituais.',
  },
  {
    name: 'Híbrido',
    summary: 'Linhagem dividida entre duas genéticas; permite anotar bônus e restrições manualmente.',
  },
  {
    name: 'Clã / Linhagem',
    summary: 'Origem nobre, influente ou marginalizada dentro de um clã.',
  },
  {
    name: 'Personalizada',
    summary: 'Defina sua própria origem na ficha após criar.',
  },
];

const CLASSES = [
  {
    id: 'Invocador',
    title: 'Invocador',
    summary: 'Foco em invocações, comando em campo e gestão de recursos.',
  },
  {
    id: 'Inato',
    title: 'Inato',
    summary: 'Foco na técnica amaldiçoada inata, garantias e habilidades por nível.',
  },
  {
    id: 'Amaldiçoado',
    title: 'Amaldiçoado',
    summary: 'Especialista em maldições, corrupção e controle de energia.',
  },
  {
    id: 'Mestre Jujutsu',
    title: 'Mestre Jujutsu',
    summary: 'Versatilidade técnica, leitura de combate e domínio tático.',
  },
  {
    id: 'Shinobi',
    title: 'Shinobi',
    summary: 'Mobilidade, furtividade, golpes rápidos e pressão constante.',
  },
  {
    id: 'Restringido',
    title: 'Restringido',
    summary: 'Sem energia amaldiçoada tradicional; foco físico e restrições próprias.',
  },
];

interface CreateCharacterPageProps {
  onCancel?: () => void;
  onCreate: (draft: SheetManualDraft) => void;
}

export function CreateCharacterPage({ onCancel, onCreate }: CreateCharacterPageProps) {
  const [step, setStep] = useState<StepId>('atributos');
  const [grau, setGrau] = useState('Grau 4');
  const [nex, setNex] = useState(5);

  const [attributes, setAttributes] = useState({
    forca: 1,
    agilidade: 1,
    vigor: 1,
    intelecto: 1,
    presenca: 1,
  });

  const [originSearch, setOriginSearch] = useState('');
  const [origin, setOrigin] = useState('Religioso');
  const [clazz, setClazz] = useState('Inato');

  const [name, setName] = useState('');
  const [player, setPlayer] = useState('');
  const [appearance, setAppearance] = useState('');
  const [personality, setPersonality] = useState('');
  const [history, setHistory] = useState('');
  const [goal, setGoal] = useState('');

  const filteredOrigins = useMemo(() => {
    const q = originSearch.trim().toLowerCase();
    if (!q) return ORIGINS;
    return ORIGINS.filter((o) => o.name.toLowerCase().includes(q));
  }, [originSearch]);

  function handleAttributeChange(key: AttributeKey, nextValue: number) {
    setAttributes((prev) => ({
      ...prev,
      [key]: Math.max(0, nextValue),
    }));
  }

  function handleFinish() {
    const draft = createManualSheetDraft({
      name: name.trim() || 'Novo Agente',
      player: player.trim(),
      origin,
      clazz,
      grau,
      nex,
      attributes,
    });

    onCreate({
      ...draft,
      // Mantém os textos descritivos prontos para o app plugar na aba Descrição
      ...(appearance || personality || history || goal ? {} : {}),
    });
  }

  const currentIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="min-h-screen w-full bg-[#0d0d0f] text-zinc-100">
      {/* Barra superior simples */}
      <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-extrabold tracking-widest text-purple-400">
            ARMAGEDOM
          </span>
          <span className="text-xs text-zinc-500">Criação de Agente (Edição Manual)</span>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-300 hover:border-purple-500 hover:text-white"
          >
            Voltar
          </button>
        )}
      </header>

      {/* Stepper horizontal no estilo C.R.I.S. */}
      <nav className="mx-auto flex max-w-4xl items-center justify-center gap-2 px-4 pt-8 pb-6 sm:gap-4">
        {STEPS.map((item, idx) => {
          const active = item.id === step;
          return (
            <div key={item.id} className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => setStep(item.id)}
                className={`text-sm font-bold transition-colors sm:text-base ${
                  active ? 'text-purple-400' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
              {idx < STEPS.length - 1 && (
                <span className="h-px w-6 bg-zinc-700 sm:w-12" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </nav>

      <main className="mx-auto max-w-5xl px-4 pb-14">
        {step === 'atributos' && (
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
            <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
              <p>
                Defina os atributos iniciais manualmente clicando nos círculos da roda. O modo
                automático fica reservado para um update futuro — aqui nada é sobrescrito sem
                você mexer.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="space-y-1 text-xs text-zinc-400">
                  <span>Grau</span>
                  <select
                    value={grau}
                    onChange={(e) => setGrau(e.target.value)}
                    className="w-full rounded border border-zinc-800 bg-[#18181b] px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option>Grau 4</option>
                    <option>Grau 3</option>
                    <option>Grau 2</option>
                    <option>Grau 1</option>
                    <option>Grau 1+</option>
                    <option>Grau Especial</option>
                    <option>Grau Ultra Especial</option>
                  </select>
                </label>
                <label className="space-y-1 text-xs text-zinc-400">
                <span>NEX (%)</span>
                <select
                    value={nex}
                    onChange={(e) => setNex(Number(e.target.value))}
                    className="w-full rounded border border-zinc-800 bg-[#18181b] px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                >
                    {NEX_OPTIONS.map((value) => (
                    <option key={value} value={value} className="bg-[#18181b] text-white">
                        {formatNex(value)}
                    </option>
                    ))}
                </select>
                </label>
              </div>
            </div>

            <div className="rounded-md border border-zinc-800 bg-[#18181b] p-4">
              <AttributeWheel values={attributes} onChange={handleAttributeChange} />
            </div>
          </div>
        )}

        {step === 'origem' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span>
                Origem selecionada:{' '}
                <strong className="text-purple-300">{origin}</strong>
              </span>
              <input
                type="text"
                value={originSearch}
                onChange={(e) => setOriginSearch(e.target.value)}
                placeholder="Buscar origem..."
                className="w-60 rounded border border-zinc-800 bg-[#18181b] px-3 py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              {filteredOrigins.map((item) => {
                const selected = origin === item.name;
                return (
                  <AccordionCard
                    key={item.name}
                    title={item.name}
                    trailing={
                      <button
                        type="button"
                        onClick={() => {
                          setOrigin(item.name);
                          setStep('classe');
                        }}
                        className={`rounded px-3 py-1 text-xs font-semibold ${
                          selected
                            ? 'bg-purple-600 text-white'
                            : 'border border-purple-500/70 bg-purple-950/30 text-purple-200 hover:bg-purple-600 hover:text-white'
                        }`}
                      >
                        {selected ? 'Selecionada' : 'Escolher'}
                      </button>
                    }
                  >
                    <p className="text-sm text-zinc-300">{item.summary}</p>
                  </AccordionCard>
                );
              })}
            </div>
          </div>
        )}

        {step === 'classe' && (
          <div className="space-y-5">
            <p className="text-sm text-zinc-300">
              Escolha a classe base do agente. Você poderá ajustar PV, PE, SAN, DT e perícias
              manualmente dentro da ficha.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CLASSES.map((item) => {
                const selected = clazz === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-md border p-4 ${
                      selected
                        ? 'border-purple-500 bg-purple-950/20'
                        : 'border-zinc-800 bg-[#18181b]'
                    }`}
                  >
                    <div className="space-y-2">
                      <h3 className="border-b border-purple-500/50 pb-1.5 text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-zinc-300">{item.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setClazz(item.id);
                        setStep('final');
                      }}
                      className="mt-4 w-full rounded bg-purple-600 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-purple-500"
                    >
                      {selected ? 'Selecionada' : 'Escolher'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 'final' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-300">
                Preencha os dados finais para abrir a ficha já pronta para edição.
              </p>
              <button
                type="button"
                onClick={handleFinish}
                className="rounded bg-purple-600 px-5 py-2 text-sm font-bold text-white hover:bg-purple-500"
              >
                Finalizar
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-zinc-300">
                <span>Personagem</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do personagem"
                  className="w-full rounded border border-zinc-800 bg-[#18181b] px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-zinc-300">
                <span>Jogador</span>
                <input
                  type="text"
                  value={player}
                  onChange={(e) => setPlayer(e.target.value)}
                  placeholder="Nome do jogador"
                  className="w-full rounded border border-zinc-800 bg-[#18181b] px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                />
              </label>
            </div>

            {(
              [
                ['Aparência', appearance, setAppearance, 'Descrição física, traços...'],
                ['Personalidade', personality, setPersonality, 'Maneirismos, opiniões...'],
                ['Histórico', history, setHistory, 'Origem, eventos marcantes...'],
                ['Objetivo', goal, setGoal, 'Motivação principal...'],
              ] as const
            ).map(([label, value, setter, placeholder]) => (
              <label key={label} className="block space-y-1 text-xs font-semibold text-zinc-300">
                <span>{label}</span>
                <textarea
                  rows={3}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded border border-zinc-800 bg-[#18181b] p-2.5 text-sm text-white focus:border-purple-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}

        {/* Navegação inferior simples */}
        <div className="mt-8 flex items-center justify-between border-t border-zinc-800/80 pt-4">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => setStep(STEPS[currentIndex - 1].id)}
            className="rounded border border-zinc-700 px-4 py-1.5 text-xs font-semibold text-zinc-200 disabled:opacity-40"
          >
            Anterior
          </button>
          {step !== 'final' ? (
            <button
              type="button"
              onClick={() => setStep(STEPS[currentIndex + 1].id)}
              className="rounded bg-purple-600/30 border border-purple-500 px-4 py-1.5 text-xs font-semibold text-purple-100 hover:bg-purple-600 hover:text-white"
            >
              Próximo
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="rounded bg-purple-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-purple-500"
            >
              Criar ficha
            </button>
          )}
        </div>
      </main>
    </div>
  );
}