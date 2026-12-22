import { useState } from 'react';
import type { EntryModalType, NewEntryPayload } from '../../types/sheet';
import { ModalShell } from '../ModalShell';

interface EntryModalProps {
  type: EntryModalType | null;
  defaultDt: number;
  onClose: () => void;
  onSubmit: (type: EntryModalType, payload: NewEntryPayload) => void;
}

const TITLES: Record<EntryModalType, string> = {
  ataque: 'Novo Ataque',
  habilidade: 'Nova Habilidade',
  ritual: 'Novo Ritual',
  item: 'Novo Item',
};

export function EntryModal({
  type,
  defaultDt,
  onClose,
  onSubmit,
}: EntryModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [damage, setDamage] = useState('');
  const [crit, setCrit] = useState('');
  const [spaces, setSpaces] = useState('1');
  const [desc, setDesc] = useState('');

  function resetFields() {
    setTitle('');
    setSubtitle('');
    setDamage('');
    setCrit('');
    setSpaces('1');
    setDesc('');
  }

  function handleClose() {
    resetFields();
    onClose();
  }

  function handleSubmit() {
    if (!type || !title.trim()) return;
    onSubmit(type, { title, subtitle, damage, crit, spaces, desc });
    resetFields();
    onClose();
  }

  return (
    <ModalShell
      open={type !== null}
      title={type ? TITLES[type] : ''}
      onClose={handleClose}
      onSubmit={handleSubmit}
    >
      <div className="space-y-1">
        <label className="text-xs font-semibold text-zinc-300">Nome*</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
        />
      </div>

      {type === 'ataque' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">Dano</label>
            <input
              type="text"
              value={damage}
              placeholder="Ex.: 2d8 + FOR"
              onChange={(e) => setDamage(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">
              Crítico
            </label>
            <input
              type="text"
              value={crit}
              placeholder="Ex.: 19 / x2"
              onChange={(e) => setCrit(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {(type === 'habilidade' || type === 'ritual') && (
        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300">
            {type === 'habilidade'
              ? 'Subtítulo / Nível (ex.: Alfa, N1, Beta)'
              : 'Subtítulo / DT / Custo'}
          </label>
          <input
            type="text"
            value={subtitle}
            placeholder={
              type === 'habilidade'
                ? 'Ex.: Habilidade de Nível 1 • Custo: 2 PE'
                : `Ex.: DT ${defaultDt} • 3 PE`
            }
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
          />
        </div>
      )}

      {type === 'item' && (
        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300">Espaços</label>
          <input
            type="text"
            value={spaces}
            onChange={(e) => setSpaces(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
          />
        </div>
      )}

      <div className="space-y-1">
        <label className="text-xs font-semibold text-zinc-300">
          Descrição (use **negrito** para roxo)
        </label>
        <textarea
          rows={4}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
        />
      </div>
    </ModalShell>
  );
}