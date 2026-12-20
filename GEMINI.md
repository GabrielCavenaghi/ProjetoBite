# ProjetoBite — Diretrizes

- Stack: Vite + React + TypeScript + Tailwind CSS + Supabase + Netlify.
- Lint: Oxlint (`npm run lint`).
- UI: Dark mode estilo C.R.I.S. (bordas zinc-800, abas/destaques roxos). Componentes base já criados: `ModalShell.tsx`, `AccordionCard.tsx`, `RichTextDescription.tsx`, `SheetShell.tsx`.
- Regras do sistema: Foco estrito no Armagedom oficial (Grau, NEX, AB, PB, LP, DT, DF, RD, PI, Encantamentos, Habilidades Alfa/N0-N6/Beta). NÃO implementar regras do Cataclisma (sem barra de maestria estilo Grim Dawn, sem divisão cumulativa de dano de lá).
- Segurança: Nunca ler/expor `.env.local` nem usar service_role no frontend.