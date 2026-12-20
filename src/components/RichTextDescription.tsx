import { Fragment } from 'react';

interface RichTextDescriptionProps {
  text: string;
  className?: string;
}

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'underline'; value: string };

const TOKEN_REGEX = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)/g;

function parseInlineTokens(line: string): InlineToken[] {
  const parts = line.split(TOKEN_REGEX).filter(Boolean);

  return parts.map((part) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return { type: 'bold', value: part.slice(2, -2) };
    }
    if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      return { type: 'underline', value: part.slice(2, -2) };
    }
    if (
      (part.startsWith('*') && part.endsWith('*') && part.length > 2) ||
      (part.startsWith('_') && part.endsWith('_') && part.length > 2)
    ) {
      return { type: 'italic', value: part.slice(1, -1) };
    }
    return { type: 'text', value: part };
  });
}

export function RichTextDescription({
  text,
  className = '',
}: RichTextDescriptionProps) {
  const lines = text.split('\n');

  return (
    <div className={`space-y-1.5 text-sm leading-relaxed text-zinc-300 ${className}`}>
      {lines.map((line, lineIndex) => {
        if (!line.trim()) {
          return <div key={lineIndex} className="h-2" />;
        }

        const tokens = parseInlineTokens(line);

        return (
          <p key={lineIndex}>
            {tokens.map((token, tokenIndex) => {
              if (token.type === 'bold') {
                return (
                  <strong
                    key={tokenIndex}
                    className="font-semibold text-purple-400"
                  >
                    {token.value}
                  </strong>
                );
              }
              if (token.type === 'italic') {
                return (
                  <em key={tokenIndex} className="italic text-zinc-200">
                    {token.value}
                  </em>
                );
              }
              if (token.type === 'underline') {
                return (
                  <span
                    key={tokenIndex}
                    className="underline decoration-purple-400/70 underline-offset-2"
                  >
                    {token.value}
                  </span>
                );
              }
              return <Fragment key={tokenIndex}>{token.value}</Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}