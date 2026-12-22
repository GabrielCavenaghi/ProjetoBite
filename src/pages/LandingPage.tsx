interface LandingSummaryItem {
  id: string;
  name: string;
  clazz: string;
  origin: string;
  grau: string;
  nex: number;
}

interface LandingPageProps {
  characters: LandingSummaryItem[];
  onStartCreate: () => void;
  onOpenCharacters: () => void;
  onSelectCharacter: (id: string) => void;
}

export function LandingPage({
  characters,
  onStartCreate,
  onOpenCharacters,
  onSelectCharacter,
}: LandingPageProps) {
  return (
    <div className="min-h-screen w-full bg-[#0d0d0f] text-zinc-100">
      <header className="sticky top-0 z-30 flex w-full items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-6 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="rounded border border-purple-500/60 bg-purple-950/40 px-2 py-0.5 text-xs font-extrabold tracking-widest text-purple-300">
            B.I.T.E.
          </span>
          <span className="text-sm font-bold tracking-wider text-white">ARMAGEDOM</span>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenCharacters}
            className="rounded border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-purple-500 hover:text-white"
          >
            Personagens ({characters.length})
          </button>
          <button
            type="button"
            onClick={onStartCreate}
            className="rounded bg-purple-600 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-purple-500"
          >
            Criar Personagem
          </button>
        </nav>
      </header>

      <main className="w-full space-y-10 px-6 py-10">
        <section className="grid w-full grid-cols-1 items-center gap-8 rounded-lg border border-zinc-800 bg-[#18181b] p-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
              Ordo Obliteratis • Mundo Espectral
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Gerenciador de Fichas do Armagedom
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-zinc-300">
              Crie e acompanhe agentes no modo de edição manual com roda de atributos em SVG,
              abas completas sem corte e estrutura pronta para evoluir ao modo automático no
              futuro.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onStartCreate}
                className="rounded bg-purple-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-purple-500"
              >
                Criar Novo Personagem
              </button>
              <button
                type="button"
                onClick={onOpenCharacters}
                className="rounded border border-purple-500/70 bg-purple-950/30 px-5 py-2.5 text-sm font-semibold text-purple-200 transition-colors hover:bg-purple-600 hover:text-white"
              >
                Personagens Já Criados
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950/80 p-5 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <span className="font-semibold uppercase tracking-wider text-zinc-400">
                Modo Atual
              </span>
              <span className="rounded bg-purple-950/60 px-2 py-0.5 text-purple-300">
                Edição Manual
              </span>
            </div>
            <p className="text-zinc-300">
              <strong className="text-white">Criação:</strong> Atributos → Origem → Classe →
              Toques Finais.
            </p>
            <p className="text-zinc-300">
              <strong className="text-white">Ficha:</strong> 3 colunas em largura total com abas
              completas.
            </p>
            <p className="text-zinc-400">
              Base reservada para Grau, NEX, LP, DT, DF, RD e extra sem sobrescrita automática.
            </p>
          </div>
        </section>

        <section className="w-full space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-300">
              Personagens Criados
            </h2>
            <button
              type="button"
              onClick={onOpenCharacters}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300"
            >
              Ver todos →
            </button>
          </div>

          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {characters.slice(0, 4).map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => onSelectCharacter(char.id)}
                className="group flex flex-col justify-between rounded-md border border-zinc-800 bg-[#18181b] p-4 text-left transition-colors hover:border-purple-500"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-white group-hover:text-purple-300">
                      {char.name}
                    </span>
                    <span className="rounded border border-purple-500/50 bg-purple-950/40 px-2 py-0.5 text-[11px] font-semibold text-purple-200">
                      Grau {char.grau}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {char.clazz || 'Sem classe'} • {char.origin || 'Sem origem'}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>NEX {char.nex}%</span>
                  <span className="font-semibold text-purple-400">Abrir ficha →</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}