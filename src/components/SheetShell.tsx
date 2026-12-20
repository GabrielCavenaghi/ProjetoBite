import { useState, type ReactNode } from 'react';

export type SheetTab = 'combate' | 'habilidades' | 'rituais' | 'inventario' | 'descricao';

interface SheetShellProps {
  header: ReactNode;
  sidebar: ReactNode;
  skills: ReactNode;
  tabsContent: Record<SheetTab, ReactNode>;
  defaultTab?: SheetTab;
}

const TABS: { id: SheetTab; label: string }[] = [
  { id: 'combate', label: 'Combate' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'rituais', label: 'Rituais' },
  { id: 'inventario', label: 'Inventário' },
  { id: 'descricao', label: 'Descrição' },
];

export function SheetShell({
  header,
  sidebar,
  skills,
  tabsContent,
  defaultTab = 'combate',
}: SheetShellProps) {
  const [activeTab, setActiveTab] = useState<SheetTab>(defaultTab);

  return (
    <div className="min-h-screen w-full bg-[#0d0d0f] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/95 px-4 py-2.5 backdrop-blur">
        {header}
      </header>

      <main className="grid w-full max-w-none grid-cols-1 gap-4 p-4 lg:grid-cols-12 xl:grid-cols-[340px_360px_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-4 lg:col-span-4 xl:col-span-1">{sidebar}</aside>

        <section className="min-w-0 rounded-md border border-zinc-800 bg-zinc-900/60 p-3 lg:col-span-3 xl:col-span-1">
          {skills}
        </section>

        <section className="flex min-w-0 flex-col rounded-md border border-zinc-800 bg-zinc-900/60 lg:col-span-5 xl:col-span-1">
          <nav className="grid grid-cols-5 border-b border-zinc-800">
            {TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-w-0 border-b-2 px-1.5 py-2.5 text-[10px] font-semibold uppercase tracking-normal transition-colors sm:px-2 sm:text-[11px] sm:tracking-wider ${
                    active
                      ? 'border-purple-500 bg-purple-950/20 text-white'
                      : 'border-transparent text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
                  }`}
                >
                  <span className="block truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="min-w-0 flex-1 p-3">{tabsContent[activeTab]}</div>
        </section>
      </main>
    </div>
  );
}