import { useRef, useState } from 'react';

export type AttributeKey = 'forca' | 'agilidade' | 'intelecto' | 'presenca' | 'vigor';

export interface AttributesState {
  forca: number;
  agilidade: number;
  intelecto: number;
  presenca: number;
  vigor: number;
}

interface AttributeWheelProps {
  values: AttributesState;
  onChange?: (key: AttributeKey, nextValue: number) => void;
  centerLabel?: string;
}

interface NodeConfig {
  key: AttributeKey;
  shortLabel: string;
  fullLabel: string;
  cx: number;
  cy: number;
  glyphs: string;
  arcId: string;
  arcPath: string;
}

const NODES: NodeConfig[] = [
  {
    key: 'agilidade',
    shortLabel: 'AGI',
    fullLabel: 'AGILIDADE',
    cx: 180,
    cy: 64,
    glyphs: 'ᛟ ᚱ ᚲ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛝ',
    arcId: 'glyph-arc-agi',
    arcPath: 'M 122 64 A 58 58 0 1 1 238 64',
  },
  {
    key: 'intelecto',
    shortLabel: 'INT',
    fullLabel: 'INTELECTO',
    cx: 294,
    cy: 148,
    glyphs: 'ᚦ ᚨ ᛉ ᛟ ᚱ ᚲ ᛊ ᛏ ᛒ',
    arcId: 'glyph-arc-int',
    arcPath: 'M 252 108 A 58 58 0 0 1 346 178',
  },
  {
    key: 'vigor',
    shortLabel: 'VIG',
    fullLabel: 'VIGOR',
    cx: 250,
    cy: 282,
    glyphs: 'ᛏ ᛒ ᛖ ᛗ ᛚ ᛝ ᚦ ᚨ ᛉ',
    arcId: 'glyph-arc-vig',
    arcPath: 'M 304 252 A 58 58 0 0 1 200 332',
  },
  {
    key: 'presenca',
    shortLabel: 'PRE',
    fullLabel: 'PRESENÇA',
    cx: 110,
    cy: 282,
    glyphs: 'ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛝ ᚦ ᚨ',
    arcId: 'glyph-arc-pre',
    arcPath: 'M 160 332 A 58 58 0 0 1 56 252',
  },
  {
    key: 'forca',
    shortLabel: 'FOR',
    fullLabel: 'FORÇA',
    cx: 66,
    cy: 148,
    glyphs: 'ᚱ ᚲ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛝ',
    arcId: 'glyph-arc-for',
    arcPath: 'M 14 178 A 58 58 0 0 1 108 108',
  },
];

const PENTAGON_POINTS = NODES.map((n) => `${n.cx},${n.cy}`).join(' ');

export function AttributeWheel({
  values,
  onChange,
  centerLabel = 'ATRIBUTOS',
}: AttributeWheelProps) {
  const [editingKey, setEditingKey] = useState<AttributeKey | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const cancelledRef = useRef(false);

  function startEditing(key: AttributeKey, currentValue: number) {
    if (!onChange || editingKey === key) return;
    cancelledRef.current = false;
    setDraftValue(String(currentValue));
    setEditingKey(key);
  }

  function commitEditing(key: AttributeKey) {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      setEditingKey(null);
      return;
    }

    const trimmed = draftValue.trim();
    if (trimmed !== '' && onChange) {
      const parsed = Number(trimmed);
      if (!Number.isNaN(parsed)) {
        onChange(key, parsed);
      }
    }
    setEditingKey(null);
  }

  function cancelEditing() {
    cancelledRef.current = true;
    setEditingKey(null);
  }

  return (
    <div className="mx-auto w-full max-w-[360px] select-none">
      <svg
        viewBox="0 0 360 360"
        className="block h-auto w-full"
        role="group"
        aria-label={centerLabel}
      >
        <defs>
          <radialGradient id="wheel-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9333ea" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#18181b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0.95" />
          </radialGradient>

          {NODES.map((node) => (
            <path key={node.arcId} id={node.arcId} d={node.arcPath} fill="none" />
          ))}
        </defs>

        {/* Conexões pentagonais e raios internos */}
        <polygon
          points={PENTAGON_POINTS}
          fill="none"
          stroke="#3f3f46"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {NODES.map((node) => (
          <line
            key={`ray-${node.key}`}
            x1={180}
            y1={184}
            x2={node.cx}
            y2={node.cy}
            stroke="#52525b"
            strokeWidth="1"
            opacity="0.65"
          />
        ))}

        {/* Núcleo central */}
        <circle
          cx={180}
          cy={184}
          r={56}
          fill="url(#wheel-core-glow)"
          stroke="#a855f7"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <text
          x={180}
          y={188}
          textAnchor="middle"
          className="fill-zinc-100 text-[12px] font-extrabold tracking-[0.22em]"
        >
          {centerLabel}
        </text>

        {/* Nós de atributo */}
        {NODES.map((node) => {
          const val = values[node.key];
          const isEditing = editingKey === node.key;
          const editable = Boolean(onChange);

          return (
            <g
              key={node.key}
              className={editable ? 'group cursor-pointer focus:outline-none' : undefined}
              role={editable ? 'button' : undefined}
              tabIndex={editable ? 0 : undefined}
              aria-label={editable ? `Editar ${node.fullLabel}` : `${node.fullLabel}: ${val}`}
              onClick={editable ? () => startEditing(node.key, val) : undefined}
              onKeyDown={
                editable && !isEditing
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        startEditing(node.key, val);
                      }
                    }
                  : undefined
              }
            >
              {/* Anel externo de glifos */}
              <text
                fill="#c084fc"
                opacity="0.55"
                className="pointer-events-none text-[8.5px] tracking-[0.35em]"
              >
                <textPath href={`#${node.arcId}`} startOffset="50%" textAnchor="middle">
                  {node.glyphs}
                </textPath>
              </text>

              {/* Borda decorativa dupla */}
              <circle
                cx={node.cx}
                cy={node.cy}
                r={45}
                fill="none"
                stroke="#9333ea"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="12 4 3 4"
              />
              <circle
                cx={node.cx}
                cy={node.cy}
                r={40}
                fill="#121216"
                stroke={isEditing ? '#d8b4fe' : '#a855f7'}
                strokeWidth="2"
                className={
                  editable
                    ? 'transition-colors group-hover:fill-[#1d1729] group-hover:stroke-purple-300'
                    : undefined
                }
              />

              {/* Valor numérico (ou input travado exatamente no mesmo lugar) */}
              {isEditing ? (
                <foreignObject
                  x={node.cx - 28}
                  y={node.cy - 32}
                  width={56}
                  height={28}
                >
                  <div className="flex h-full w-full items-center justify-center">
                    <input
                      type="number"
                      autoFocus
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onFocus={(e) => e.currentTarget.select()}
                      onBlur={() => commitEditing(node.key)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitEditing(node.key);
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          cancelEditing();
                        }
                      }}
                      style={{ appearance: 'textfield' }}
                      className="h-full w-full rounded border border-purple-400 bg-zinc-950 p-0 text-center text-[16px] font-extrabold leading-none text-white focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                </foreignObject>
              ) : (
                <text
                  x={node.cx}
                  y={node.cy - 12}
                  textAnchor="middle"
                  className="pointer-events-none fill-white text-[18px] font-extrabold"
                >
                  {val}
                </text>
              )}

              <text
                x={node.cx}
                y={node.cy + 4}
                textAnchor="middle"
                className="pointer-events-none fill-zinc-400 text-[7px] font-semibold tracking-wider"
              >
                {node.fullLabel}
              </text>
              <text
                x={node.cx}
                y={node.cy + 20}
                textAnchor="middle"
                className="pointer-events-none fill-purple-400 text-[11px] font-bold tracking-widest"
              >
                {node.shortLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default AttributeWheel;