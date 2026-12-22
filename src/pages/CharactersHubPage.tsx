import { useMemo, useState } from 'react';

export interface CharacterSummary {
  id: string;
  name: string;
  player: string;
  clazz: string;
  origin: string;
  grau: string;
  nex: number;
}

interface CharactersHubPageProps {
  characters: CharacterSummary[];
  onBackLanding: () => void;
  onCreateNew: () => void;
  onOpenSheet: (id: string) => void;
  onDeleteCharacter: (id: string) => void;
}

export function CharactersHubPage({
  characters,
  onBackLanding,
  onCreateNew,
  onOpenSheet,
  onDeleteCharacter,
}: CharactersHubPageProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.clazz.toLowerCase().includes(q) ||
        c.origin.toLowerCase().includes(q)
    );
  }, [characters, search]);

  return (
    <div className="min-h-screen w-full bg-[#0d0d0f] text-zinc-100">
      <header className="sticky top-0 z-30 flex w-full flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/95 px-6 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackLanding}
            className="rounded border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-300 hover:border-purple-500 hover:text-white"
          >
            Início
          </button>
          <h1 className="text-sm font-bold uppercase tracking-wider text-white">
            Personagens Criados
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar agente, classe ou origem..."
            className="w-64 rounded border border-zinc-800 bg-[#18181b] px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onCreateNew}
            className="rounded bg-purple-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-purple-500"
          >
            + Nova Ficha
          </button>
        </div>
      </header>

      <main className="w-full px-6 py-8">
        {filtered.length === 0 ? (
          <div className="rounded-md border border-zinc-800 bg-[#18181b] p-8 text-center">
            <p className="text-sm text-zinc-300">Nenhum personagem encontrado.</p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 rounded bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500"
            >
              Criar Primeiro Personagem
            </button>
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((char) => (
              <div
                key={char.id}
                className="flex flex-col justify-between rounded-md border border-zinc-800 bg-[#18181b] p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-white">{char.name}</h2>
                    <span className="rounded border border-purple-500/60 bg-purple-950/40 px-2 py-0.5 text-[11px] font-semibold text-purple-200">
                      Grau {char.grau}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {char.clazz || 'Classe não definida'} • {char.origin || 'Origem não definida'}
                  </p>
                  {char.player && (
                    <p className="text-[11px] text-zinc-500">Jogador: {char.player}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3">
                  <span className="text-xs font-semibold text-zinc-400">NEX {char.nex}%</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDeleteCharacter(char.id)}
                      className="rounded border border-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-400 transition-colors hover:border-red-500/60 hover:bg-red-950/30 hover:text-red-300"
                    >
                      Excluir
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSheet(char.id)}
                      className="rounded border border-purple-500/80 bg-purple-600/20 px-3 py-1 text-xs font-semibold text-purple-200 hover:bg-purple-600 hover:text-white"
                    >
                      Abrir Ficha
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}