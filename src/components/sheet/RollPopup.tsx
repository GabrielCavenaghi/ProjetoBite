import { useState } from 'react';
import type { RollPopupEntry } from '../../types/sheet';
import { formatCompactNumber, formatExactNumber } from '../../utils/dice';

interface RollPopupProps {
  current: RollPopupEntry | null;
  history: RollPopupEntry[];
  onSelectHistory: (entry: RollPopupEntry) => void;
  onClose: () => void;
}

export function RollPopup({
  current,
  history,
  onSelectHistory,
  onClose,
}: RollPopupProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  if (!current) return null;

  const isAttack = current.kind === 'attack' && current.attackTotal !== undefined;
  const hasReductions = current.damageRoll.terms.some((t) => t.wasReduced);
  const allWarnings = [
    ...(current.attackRoll?.warnings ?? []),
    ...current.damageRoll.warnings,
  ];
  const uniqueWarnings = Array.from(new Set(allWarnings));

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[330px] max-w-[calc(100vw-2rem)]">
      {showHistory && history.length > 1 && (
        <div className="mb-2 max-h-48 overflow-y-auto rounded-lg border border-zinc-800 bg-[#121216]/95 p-2 shadow-2xl backdrop-blur">
          <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <span>Histórico ({history.length})</span>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-zinc-500 hover:text-zinc-200"
            >
              Fechar
            </button>
          </div>
          <div className="space-y-1">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectHistory(item);
                  setShowHistory(false);
                }}
                className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs transition-colors ${
                  item.id === current.id
                    ? 'bg-purple-600/25 text-white'
                    : 'text-zinc-300 hover:bg-zinc-800/80'
                }`}
              >
                <span className="truncate pr-2 font-medium">{item.title}</span>
                <span className="shrink-0 font-mono font-bold text-purple-300">
                  {formatCompactNumber(item.damageTotal)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className={`relative overflow-hidden rounded-lg border bg-[#111115]/95 shadow-[0_0_30px_rgba(147,51,234,0.22)] backdrop-blur-md ${
          current.isCrit ? 'border-emerald-400/70' : 'border-purple-500/60'
        }`}
      >
        {/* Brilho decorativo de fundo inspirado no C.R.I.S. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 -top-8 h-24 w-24 rounded-full bg-purple-600/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-cyan-500/15 blur-2xl"
        />

        <div className="relative p-3.5">
          {/* Topo: título + fechar */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="truncate text-sm font-extrabold text-white">
                  {current.title}
                </h4>
                {current.isCrit && (
                  <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Crítico ×{current.critMultiplier}
                  </span>
                )}
              </div>
              {current.subtitle && (
                <p className="truncate text-[11px] text-zinc-400">
                  {current.subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar resultado"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-lg leading-none text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              ×
            </button>
          </div>

          {/* Conteúdo principal */}
          <div className="mt-2.5 flex items-center gap-3">
            {/* Emblema D20 estilizado */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-purple-500/30 bg-zinc-950/70">
              <svg
                viewBox="0 0 24 24"
                className={`h-8 w-8 ${
                  current.isCrit ? 'text-emerald-400' : 'text-purple-400'
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="12 2 20.5 7 20.5 17 12 22 3.5 17 3.5 7" />
                <polygon points="12 2 16.5 9.5 7.5 9.5" />
                <polyline points="3.5 7 7.5 9.5 12 16.5 16.5 9.5 20.5 7" />
                <polyline points="3.5 17 12 16.5 20.5 17" />
                <line x1="12" y1="16.5" x2="12" y2="22" />
              </svg>
            </div>

            {isAttack ? (
              <div className="grid flex-1 grid-cols-[1fr_1px_1fr] items-center gap-2 text-center">
                <div
                  title={`Ataque exato: ${formatExactNumber(current.attackTotal!)}`}
                >
                  <div
                    className={`font-mono text-3xl font-black leading-none tracking-tight ${
                      current.naturalDie === 1
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {formatCompactNumber(current.attackTotal!)}
                  </div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Ataque
                    {current.naturalDie !== null &&
                      current.naturalDie !== undefined && (
                        <span className="ml-1 font-mono text-zinc-500">
                          (d{current.naturalDie})
                        </span>
                      )}
                  </div>
                </div>

                <div className="h-10 w-px bg-zinc-700/80" />

                <div
                  title={`Dano exato: ${formatExactNumber(current.damageTotal)}`}
                >
                  <div className="font-mono text-3xl font-black leading-none tracking-tight text-white">
                    {formatCompactNumber(current.damageTotal)}
                  </div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Dano
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="flex-1 text-center"
                title={`Resultado exato: ${formatExactNumber(current.damageTotal)}`}
              >
                <div className="font-mono text-3xl font-black leading-none tracking-tight text-white">
                  {formatCompactNumber(current.damageTotal)}
                </div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  {current.kind === 'ritual' ? 'Ritual' : 'Resultado'}
                </div>
              </div>
            )}
          </div>

          {/* Barra inferior compacta */}
          <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-2 text-[10px]">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="font-semibold uppercase tracking-wider text-purple-300 hover:text-purple-200"
            >
              {showDetails ? 'Ocultar detalhes' : 'Ver detalhes'}
              {hasReductions && ' • Reduzido'}
            </button>

            {history.length > 1 && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-200"
              >
                Histórico ({history.length})
              </button>
            )}
          </div>

          {/* Detalhes expansíveis */}
          {showDetails && (
            <div className="mt-2 space-y-2 rounded border border-zinc-800 bg-zinc-950/90 p-2.5 text-[11px] text-zinc-300">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Valor exato:</span>
                <span className="break-all font-mono font-bold text-white">
                  {formatExactNumber(current.damageTotal)}
                </span>
              </div>

              {current.isCrit && current.baseDamage !== undefined && (
                <div className="flex items-center justify-between gap-2 text-emerald-300">
                  <span>Crítico aplicado:</span>
                  <span className="font-mono">
                    {formatCompactNumber(current.baseDamage)} ×{' '}
                    {current.critMultiplier}
                  </span>
                </div>
              )}

              {current.attackRoll && (
                <div className="border-t border-zinc-800/80 pt-1.5">
                  <div className="text-[10px] font-bold uppercase text-zinc-500">
                    Teste de Ataque ({current.attackRoll.expression})
                  </div>
                  {current.attackRoll.terms.map((t, idx) => (
                    <div key={idx} className="font-mono text-[10px] text-zinc-400">
                      {t.wasReduced
                        ? `${t.originalExpression} → ${t.reducedExpression}`
                        : t.originalExpression}
                      {t.rolls.length > 0 && ` [${t.rolls.join(', ')}]`}
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-zinc-800/80 pt-1.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">
                  Fórmula ({current.damageRoll.expression})
                </div>
                {current.damageRoll.terms.length === 0 ? (
                  <div className="text-[10px] text-zinc-500">
                    Aritmética pura (sem dados).
                  </div>
                ) : (
                  <div className="mt-0.5 max-h-24 space-y-0.5 overflow-y-auto">
                    {current.damageRoll.terms.map((t, idx) => (
                      <div
                        key={idx}
                        className="font-mono text-[10px] text-zinc-400"
                      >
                        {t.wasReduced ? (
                          <>
                            <span className="text-purple-300">
                              {t.originalExpression} → {t.reducedExpression}
                            </span>{' '}
                            (= {formatExactNumber(t.scaledTotal)})
                          </>
                        ) : (
                          <>
                            {t.originalExpression}
                            {t.rolls.length > 0
                              ? ` [${t.rolls.join(', ')}]`
                              : ` = ${formatExactNumber(t.scaledTotal)}`}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {uniqueWarnings.length > 0 && (
                <div className="space-y-1 border-t border-amber-500/30 pt-1.5 text-[10px] text-amber-300">
                  {uniqueWarnings.map((w, idx) => (
                    <p key={idx}>⚠ {w}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}