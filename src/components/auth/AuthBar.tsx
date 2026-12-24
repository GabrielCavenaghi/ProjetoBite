import type { User } from '@supabase/supabase-js';
import type { SyncStatus } from '../../hooks/useCharacters';

interface AuthBarProps {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  isSupabaseConfigured: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  localImportCount: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onImportLocal: () => void;
  onDismissImport: () => void;
  onRetrySync: () => void;
  onClearAuthError: () => void;
}

const STATUS_BADGE: Record<SyncStatus, { label: string; className: string }> = {
  local: {
    label: 'Modo local',
    className: 'border-zinc-700 bg-zinc-900 text-zinc-400',
  },
  loading: {
    label: 'Carregando nuvem...',
    className: 'border-purple-500/40 bg-purple-950/40 text-purple-300',
  },
  saving: {
    label: 'Salvando...',
    className: 'border-amber-500/40 bg-amber-950/30 text-amber-300',
  },
  saved: {
    label: 'Salvo na nuvem',
    className: 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300',
  },
  error: {
    label: 'Erro de sincronização',
    className: 'border-red-500/50 bg-red-950/40 text-red-300',
  },
};

export function AuthBar({
  user,
  authLoading,
  authError,
  isSupabaseConfigured,
  syncStatus,
  syncError,
  localImportCount,
  onSignIn,
  onSignOut,
  onImportLocal,
  onDismissImport,
  onRetrySync,
  onClearAuthError,
}: AuthBarProps) {
  const badge = STATUS_BADGE[syncStatus];
  const avatarUrl =
    typeof user?.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null;
  const displayName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : user?.email ?? 'Usuário';

  return (
    <div className="border-b border-zinc-800/90 bg-zinc-950/95 px-4 py-1.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold uppercase tracking-widest text-purple-400">
            Armagedom
          </span>
          <span
            className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
          >
            {authLoading ? 'Verificando sessão...' : badge.label}
          </span>
          {syncStatus === 'error' && (
            <button
              type="button"
              onClick={onRetrySync}
              className="rounded border border-red-500/50 px-2 py-0.5 text-[10px] font-semibold text-red-200 hover:bg-red-600 hover:text-white"
            >
              Tentar novamente
            </button>
          )}
          {syncError && (
            <span className="max-w-xs truncate text-[10px] text-red-400" title={syncError}>
              {syncError}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user && localImportCount > 0 && (
            <div className="flex items-center gap-1 rounded border border-purple-500/50 bg-purple-950/40 px-2 py-0.5">
              <button
                type="button"
                onClick={onImportLocal}
                className="text-[11px] font-semibold text-purple-200 hover:text-white"
              >
                Importar {localImportCount}{' '}
                {localImportCount === 1 ? 'ficha local' : 'fichas locais'}
              </button>
              <button
                type="button"
                onClick={onDismissImport}
                aria-label="Ignorar importação"
                className="ml-1 text-zinc-400 hover:text-white"
              >
                ×
              </button>
            </div>
          )}

          {authError && (
            <div className="flex items-center gap-1 text-[10px] text-red-400">
              <span>{authError}</span>
              <button
                type="button"
                onClick={onClearAuthError}
                className="text-zinc-400 hover:text-white"
              >
                ×
              </button>
            </div>
          )}

          {!isSupabaseConfigured ? (
            <span className="text-[10px] text-zinc-500">
              Configure .env.local para ativar login
            </span>
          ) : authLoading ? null : user ? (
            <div className="flex items-center gap-2">
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full border border-purple-500/50 object-cover"
                />
              )}
              <span className="hidden max-w-[160px] truncate text-zinc-200 sm:inline">
                {displayName}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-red-500/60 hover:text-red-300"
              >
                Sair
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="rounded border border-purple-500/80 bg-purple-600/20 px-3 py-1 text-[11px] font-bold text-purple-100 transition-colors hover:bg-purple-600 hover:text-white"
            >
              Entrar com Google
            </button>
          )}
        </div>
      </div>
    </div>
  );
}