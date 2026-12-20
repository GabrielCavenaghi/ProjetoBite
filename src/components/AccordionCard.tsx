import { useId, useState, type ReactNode } from 'react';

export interface AccordionMetaBadge {
  label: string;
  value: string;
}

interface AccordionCardProps {
  title: string;
  subtitle?: string;
  badges?: AccordionMetaBadge[];
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: (nextOpen: boolean) => void;
  /** Slot à direita no cabeçalho (ex.: checkbox de equipado em Inventário ou botão "+" em Adicionar Habilidade) */
  trailing?: ReactNode;
  /** Conteúdo exibido quando o card é expandido */
  children: ReactNode;
  className?: string;
}

export function AccordionCard({
  title,
  subtitle,
  badges,
  defaultOpen = false,
  open: controlledOpen,
  onToggle,
  trailing,
  children,
  className = '',
}: AccordionCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const panelId = useId();

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  function handleToggle() {
    const next = !isOpen;
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onToggle?.(next);
  }

  return (
    <div
      className={`rounded-md border border-zinc-800 bg-[#18181b] transition-colors ${
        isOpen ? 'border-zinc-700' : 'hover:border-zinc-700/80'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={handleToggle}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
        >
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={`mt-0.5 h-5 w-5 shrink-0 text-purple-400 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-100">{title}</p>

            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-zinc-400">{subtitle}</p>
            )}

            {badges && badges.length > 0 && (
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {badges.map((badge) => (
                  <span key={`${badge.label}-${badge.value}`} className="text-zinc-300">
                    <span className="font-medium text-purple-400">{badge.label}:</span>{' '}
                    {badge.value}
                  </span>
                ))}
              </div>
            )}
          </div>
        </button>

        {trailing && (
          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
            {trailing}
          </div>
        )}
      </div>

      {isOpen && (
        <div
          id={panelId}
          className="border-t border-zinc-800/90 px-3.5 py-3 text-sm text-zinc-300"
        >
          {children}
        </div>
      )}
    </div>
  );
}