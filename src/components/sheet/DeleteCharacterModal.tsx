interface DeleteCharacterModalProps {
  characterName: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteCharacterModal({
  characterName,
  onCancel,
  onConfirm,
}: DeleteCharacterModalProps) {
  if (!characterName) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-5 shadow-2xl"
      >
        <div className="space-y-1.5">
          <h3
            id="delete-sheet-title"
            className="text-base font-bold text-white"
          >
            Deletar ficha?
          </h3>
          <p className="text-sm text-zinc-300">
            Tem certeza que deseja excluir{' '}
            <strong className="text-white">{characterName}</strong>? Essa ação
            remove a ficha salva neste navegador e não pode ser desfeita.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-500"
          >
            Deletar ficha
          </button>
        </div>
      </div>
    </div>
  );
}