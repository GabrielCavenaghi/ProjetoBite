export const MAX_DICE_PER_TERM = 1000;
export const MAX_DISPLAYED_ROLLS = 30;
export const MAX_DICE_TERMS = 100;
const STANDARD_DICE_SIDES = new Set([4, 6, 8, 10, 12, 20, 100]);

export class DiceParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiceParseError';
  }
}

export interface DiceTermResult {
  originalExpression: string;
  originalCount: number;
  sides: number;
  effectiveCount: number;
  factor: number;
  wasReduced: boolean;
  isExactFactor: boolean;
  divisions: number;
  rawSum: number;
  scaledTotal: number;
  rolls: number[];
  maxRoll: number;
  reducedExpression: string;
}

export interface DiceRollResult {
  expression: string;
  rawTotal: number;
  total: number;
  terms: DiceTermResult[];
  warnings: string[];
}

export interface CritConfig {
  margin: number;
  multiplier: number;
}

interface Token {
  type: 'NUMBER' | 'D' | 'OP' | 'LPAREN' | 'RPAREN';
  value: string;
}

function ceilWithEpsilon(value: number): number {
  const eps = Math.max(1e-12, Math.abs(value) * 1e-12);
  const rounded = Math.ceil(value - eps);
  return rounded === 0 ? 0 : rounded;
}

function formatFactor(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
}

function normalizeNumberString(raw: string): string {
  const trimmed = raw.replace(/\s|_/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(trimmed)) {
    return trimmed.replace(/\./g, '');
  }
  return trimmed.replace(',', '.');
}

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expression.length) {
    const ch = expression[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9]/.test(ch) || ch === '.' || ch === ',') {
      let raw = '';
      while (i < expression.length && /[0-9.,_]/.test(expression[i])) {
        raw += expression[i];
        i += 1;
      }
      const normalized = normalizeNumberString(raw);
      const parsed = Number(normalized);
      if (!Number.isFinite(parsed)) {
        throw new DiceParseError(`Número inválido: "${raw}".`);
      }
      tokens.push({ type: 'NUMBER', value: normalized });
      continue;
    }

    if (ch === 'd' || ch === 'D') {
      tokens.push({ type: 'D', value: 'd' });
      i += 1;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '/' || ch === '*') {
      tokens.push({ type: 'OP', value: ch });
      i += 1;
      continue;
    }

    if (ch === 'x' || ch === 'X' || ch === '×') {
      tokens.push({ type: 'OP', value: '*' });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i += 1;
      continue;
    }

    throw new DiceParseError(`Caractere inválido na expressão: "${ch}".`);
  }

  return tokens;
}

function rollSingleDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

function evaluateDiceTerm(
  rawCount: number,
  rawSides: number,
  warnings: string[]
): DiceTermResult {
  if (!Number.isInteger(rawCount) || rawCount < 0) {
    throw new DiceParseError(
      `A quantidade de dados deve ser um número inteiro positivo (recebido: ${rawCount}).`
    );
  }
  if (!Number.isInteger(rawSides) || rawSides < 1) {
    throw new DiceParseError(
      `O tipo de dado deve ser pelo menos d1 (recebido: d${rawSides}).`
    );
  }

  const originalExpression = `${rawCount}d${rawSides}`;

  if (rawCount === 0) {
    return {
      originalExpression,
      originalCount: 0,
      sides: rawSides,
      effectiveCount: 0,
      factor: 1,
      wasReduced: false,
      isExactFactor: true,
      divisions: 0,
      rawSum: 0,
      scaledTotal: 0,
      rolls: [],
      maxRoll: 0,
      reducedExpression: originalExpression,
    };
  }

  if (!STANDARD_DICE_SIDES.has(rawSides)) {
    const msg = `Dado fora da escala padrão detectado: d${rawSides}.`;
    if (!warnings.includes(msg)) warnings.push(msg);
  }

  let scaled = rawCount;
  let divisions = 0;

  while (scaled > MAX_DICE_PER_TERM) {
    scaled /= 2;
    divisions += 1;
  }

  const wasReduced = rawCount > MAX_DICE_PER_TERM;
  const isExactFactor = Number.isInteger(scaled);
  const effectiveCount = isExactFactor
    ? scaled
    : Math.max(1, Math.round(scaled));
  const factor = wasReduced ? rawCount / effectiveCount : 1;

  if (wasReduced && !isExactFactor) {
    warnings.push(
      `Divisão não exata em ${originalExpression}: usando fator decimal (${effectiveCount}d${rawSides} × ${formatFactor(factor)}).`
    );
  }

  const saveRolls = effectiveCount <= MAX_DISPLAYED_ROLLS;
  const rolls: number[] = [];
  let rawSum = 0;
  let maxRoll = 0;

  for (let i = 0; i < effectiveCount; i += 1) {
    const rolled = rollSingleDie(rawSides);
    rawSum += rolled;
    if (rolled > maxRoll) maxRoll = rolled;
    if (saveRolls) rolls.push(rolled);
  }

  const scaledTotal = rawSum * factor;
  const reducedExpression = wasReduced
    ? `${effectiveCount}d${rawSides} × ${formatFactor(factor)}`
    : originalExpression;

  return {
    originalExpression,
    originalCount: rawCount,
    sides: rawSides,
    effectiveCount,
    factor,
    wasReduced,
    isExactFactor,
    divisions,
    rawSum,
    scaledTotal,
    rolls,
    maxRoll,
    reducedExpression,
  };
}

export function rollDiceExpression(expression: string): DiceRollResult {
  const cleaned = expression.trim();
  if (!cleaned) {
    throw new DiceParseError('Digite uma expressão de dados.');
  }

  const tokens = tokenize(cleaned);
  if (tokens.length === 0) {
    throw new DiceParseError('Digite uma expressão de dados.');
  }

  const terms: DiceTermResult[] = [];
  const warnings: string[] = [];
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    const tok = tokens[pos];
    pos += 1;
    return tok;
  }

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'OP' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (peek()?.type === 'OP' && (peek()?.value === '*' || peek()?.value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      if (op === '/') {
        if (right === 0) {
          throw new DiceParseError('Divisão por zero não é permitida.');
        }
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'OP' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const value = parseUnary();
      return op === '-' ? -value : value;
    }
    return parseDiceOrPrimary();
  }

  function parseDiceOrPrimary(): number {
    if (peek()?.type === 'D') {
      consume();
      const sidesValue = parsePrimary();
      if (terms.length >= MAX_DICE_TERMS) {
        throw new DiceParseError(`Limite de ${MAX_DICE_TERMS} termos de dado por expressão.`);
      }
      const result = evaluateDiceTerm(1, sidesValue, warnings);
      terms.push(result);
      return result.scaledTotal;
    }

    const left = parsePrimary();

    if (peek()?.type === 'D') {
      consume();
      const sidesValue = parsePrimary();
      if (terms.length >= MAX_DICE_TERMS) {
        throw new DiceParseError(`Limite de ${MAX_DICE_TERMS} termos de dado por expressão.`);
      }
      const result = evaluateDiceTerm(left, sidesValue, warnings);
      terms.push(result);
      return result.scaledTotal;
    }

    return left;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) {
      throw new DiceParseError('Expressão incompleta.');
    }

    if (tok.type === 'NUMBER') {
      consume();
      return Number(tok.value);
    }

    if (tok.type === 'LPAREN') {
      consume();
      const value = parseExpression();
      if (peek()?.type !== 'RPAREN') {
        throw new DiceParseError('Parêntese "(" não foi fechado.');
      }
      consume();
      return value;
    }

    throw new DiceParseError(`Token inesperado: "${tok.value}".`);
  }

  const rawTotal = parseExpression();

  if (pos < tokens.length) {
    throw new DiceParseError(`Token inesperado ao final: "${tokens[pos].value}".`);
  }

  if (!Number.isFinite(rawTotal)) {
    throw new DiceParseError('O resultado excedeu o limite numérico suportado.');
  }

  if (Math.abs(rawTotal) > Number.MAX_SAFE_INTEGER) {
    warnings.push(
      'Valor acima de 9Q: precisão aproximada nas últimas casas decimais.'
    );
  }

  return {
    expression: cleaned,
    rawTotal,
    total: ceilWithEpsilon(rawTotal),
    terms,
    warnings,
  };
}

export function getNaturalDieForCrit(roll: DiceRollResult): number | null {
  const d20Term = roll.terms.find((t) => t.sides === 20 && t.effectiveCount > 0);
  if (d20Term) return d20Term.maxRoll;
  const firstTerm = roll.terms.find((t) => t.effectiveCount > 0);
  return firstTerm ? firstTerm.maxRoll : null;
}

export function parseCritConfig(
  critText: string,
  marginOverride?: number,
  multiplierOverride?: number
): CritConfig {
  let margin = 20;
  let multiplier = 1;

  const text = (critText || '').trim();
  if (text) {
    const pairA = text.match(/(\d+)\s*[/|]\s*[xX×]?\s*(\d+(?:[.,]\d+)?)/);
    const pairB = text.match(/(\d+)\s*[/|]\s*(\d+(?:[.,]\d+)?)\s*[xX×]/);
    const onlyMultA = text.match(/[xX×]\s*(\d+(?:[.,]\d+)?)/);
    const onlyMultB = text.match(/(\d+(?:[.,]\d+)?)\s*[xX×]/);
    const onlyNum = text.match(/^\d+$/);

    if (pairB) {
      margin = Number(pairB[1]);
      multiplier = Number(pairB[2].replace(',', '.'));
    } else if (pairA) {
      margin = Number(pairA[1]);
      multiplier = Number(pairA[2].replace(',', '.'));
    } else if (onlyMultA) {
      margin = 20;
      multiplier = Number(onlyMultA[1].replace(',', '.'));
    } else if (onlyMultB) {
      margin = 20;
      multiplier = Number(onlyMultB[1].replace(',', '.'));
    } else if (onlyNum) {
      const n = Number(onlyNum[0]);
      if (n <= 1) {
        margin = 20;
        multiplier = 1;
      } else {
        margin = n;
        multiplier = 2;
      }
    }
  }

  if (typeof marginOverride === 'number' && Number.isFinite(marginOverride)) {
    margin = marginOverride;
  }
  if (
    typeof multiplierOverride === 'number' &&
    Number.isFinite(multiplierOverride)
  ) {
    multiplier = multiplierOverride;
  }

  return {
    margin: Math.max(1, margin),
    multiplier: Math.max(1, multiplier),
  };
}

export function formatCritLabel(config: CritConfig): string {
  if (config.multiplier <= 1) return 'x1';
  const mult = Number.isInteger(config.multiplier)
    ? String(config.multiplier)
    : String(config.multiplier).replace('.', ',');
  return `${config.margin}/x${mult}`;
}

export function applyCritMultiplier(baseTotal: number, multiplier: number): number {
  return ceilWithEpsilon(baseTotal * multiplier);
}

const COMPACT_SUFFIXES = [
  { value: 1e24, symbol: 'Sp' },
  { value: 1e21, symbol: 'Sx' },
  { value: 1e18, symbol: 'Qi' },
  { value: 1e15, symbol: 'Q' },
  { value: 1e12, symbol: 'T' },
  { value: 1e9, symbol: 'B' },
  { value: 1e6, symbol: 'M' },
  { value: 1e3, symbol: 'k' },
];

export function formatCompactNumber(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (abs < 1000) {
    return `${sign}${String(abs).replace('.', ',')}`;
  }

  if (abs >= 1e27) {
    return `${sign}${abs.toExponential(2).replace('.', ',')}`;
  }

  for (let i = 0; i < COMPACT_SUFFIXES.length; i += 1) {
    const suffix = COMPACT_SUFFIXES[i];
    if (abs >= suffix.value) {
      const scaled = abs / suffix.value;
      const rounded = Number(scaled.toFixed(2));
      if (rounded >= 1000 && i > 0) {
        return `${sign}1${COMPACT_SUFFIXES[i - 1].symbol}`;
      }
      const formatted = rounded
        .toFixed(2)
        .replace(/\.?0+$/, '')
        .replace('.', ',');
      return `${sign}${formatted}${suffix.symbol}`;
    }
  }

  return `${sign}${abs}`;
}

export function formatExactNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2,
  }).format(value);
}