import type { CharacterMock } from '../../mocks/characterMock';
import {
  GRAU_OPTIONS,
  INPUT_CLASS,
  LABEL_CLASS,
  NEX_OPTIONS,
} from '../../types/sheet';
import { formatNex } from '../../utils/sheetHelpers';

interface SheetHeaderProps {
  char: CharacterMock;
  editMode: boolean;
  onToggleEditMode: () => void;
  onUpdateSheet: (updater: (prev: CharacterMock) => CharacterMock) => void;
  onGoLanding: () => void;
  onGoSheets: () => void;
  onGoCreate: () => void;
  onRequestDelete: () => void;
}

export function SheetHeader({
  char,
  editMode,
  onToggleEditMode,
  onUpdateSheet,
  onGoLanding,
  onGoSheets,
  onGoCreate,
  onRequestDelete,
}: SheetHeaderProps) {
  const grauChoices = GRAU_OPTIONS.includes(char.grau)
    ? GRAU_OPTIONS
    : [char.grau, ...GRAU_OPTIONS];
  const nexChoices = NEX_OPTIONS.includes(char.nex)
    ? NEX_OPTIONS
    : [...NEX_OPTIONS, char.nex].sort((a, b) => a - b);

  return (
    <div className="flex w-full max-w-none flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onGoLanding}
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
                onChange={(e) =>
                  onUpdateSheet((prev) => ({ ...prev, name: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Jogador</span>
              <input
                type="text"
                value={char.player}
                onChange={(e) =>
                  onUpdateSheet((prev) => ({ ...prev, player: e.target.value }))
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
                  onUpdateSheet((prev) => ({ ...prev, origin: e.target.value }))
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
                  onUpdateSheet((prev) => ({ ...prev, clazz: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-0.5">
              <span className={LABEL_CLASS}>Grau</span>
              <select
                value={char.grau}
                onChange={(e) =>
                  onUpdateSheet((prev) => ({ ...prev, grau: e.target.value }))
                }
                className={INPUT_CLASS}
              >
                {grauChoices.map((g) => (
                  <option
                    key={g}
                    value={g}
                    className="bg-[#18181b] text-white"
                  >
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
                  onUpdateSheet((prev) => ({
                    ...prev,
                    nex: Number(e.target.value),
                  }))
                }
                className={INPUT_CLASS}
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
          onClick={onToggleEditMode}
          className={`rounded border px-3 py-1.5 text-xs font-bold transition-colors ${
            editMode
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
          onClick={onGoSheets}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-purple-500 hover:text-white"
        >
          Personagens
        </button>
        <button
          type="button"
          onClick={onGoCreate}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-purple-500 hover:text-white"
        >
          Nova Ficha
        </button>
        <button
          type="button"
          onClick={onRequestDelete}
          className="rounded border border-red-500/40 bg-red-950/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition-colors hover:border-red-500 hover:bg-red-600 hover:text-white"
        >
          Deletar Ficha
        </button>
      </div>
    </div>
  );
}