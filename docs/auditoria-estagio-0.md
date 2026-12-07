# Auditoria anti-slop — Estágio 0

Data: 07/12/2026 · Escopo: `frontend/nextjs` (todas as rotas e componentes) · Nenhum código alterado neste estágio.

Legenda: **P** = proibição da lista, **T** = tell de geração automática (padrão que não está na lista, mas entrega a origem).

## Tipografia

| # | Achado | Onde | Tipo |
|---|--------|------|------|
| 1 | Monoespaçada usada como adorno de "técnico/editorial" em 12 pontos (rótulos, legendas, rodapé, contador) | `page.module.css:91,138,210`; `dropzone.module.css:185,223,252`; `metadata-form.module.css:48,111`; `linter-panel.module.css:56`; `document-preview.module.css:22,108`; `download-action.module.css:14`; `error-banner.module.css:16` | P + T |
| 2 | Texto em 9 px (`0.5625rem`) em 11 lugares e 10–11 px em outros 8 — ilegível, e a repetição cria textura uniforme de template | idem acima | T |
| 3 | Caixa-alta com `letter-spacing` em praticamente todo rótulo pequeno (eyebrow, label, hint, footer) | `page.module.css:60-67,75-83,136-147,209-215`; `linter-panel.module.css:31-38,162-173`; `metadata-form.module.css:47-53,109-116` | T |
| 4 | O próprio `DESIGN.md` prescreve Inter/system-ui, `#ffffff` e `#0ea5e9` — contraria as regras anti-slop e já não corresponde aos tokens implementados | `DESIGN.md:43-70` | P + T |

## Cor

| # | Achado | Onde | Tipo |
|---|--------|------|------|
| 5 | Branco puro na folha simulada | `document-preview.module.css:47` | P |
| 6 | Token inexistente `--color-warn-700` (cor cai no valor herdado) e hexadecimal solto `#f4dcd7` | `error-banner.module.css:60,64` | Bug |
| 7 | `filter: saturate(0.65)` para estado desabilitado — filtro caro para um efeito que opacidade resolve | `dropzone.module.css:103` | Performance |
| 8 | Cinco famílias de acento (sépia, navy, moss, ochre, brick) competindo; navy "info" não tem função semântica distinta | `design-tokens.css:24-46,76-87` | T |

## Layout

| # | Achado | Onde | Tipo |
|---|--------|------|------|
| 9 | Card dentro de card: `page.tsx` embrulha `MetadataForm` em `.card`, que já renderiza `.card` — borda e sombra duplicadas | `page.tsx:171` + `metadata-form.tsx:46` | P |
| 10 | Grade de 3 colunas idênticas para 5 campos de formatação | `metadata-form.module.css:105` | P |
| 11 | Sete linhas consecutivas de 2 colunas idênticas no formulário — ritmo vertical monótono | `metadata-form.tsx:61-190` | P (repetição de ritmo) |
| 12 | Estado vazio centralizado, genérico: traço, título e parágrafo. Nenhum elemento concreto do produto | `page.module.css:161-174` + `page.tsx:196-205` | P (hero) |
| 13 | Folha A4 fixa em 210 mm sem escala — estoura a coluna abaixo de ~850 px | `document-preview.module.css:43` | Resiliência |
| 14 | Painel "Revisar metadados" é um card que só repete a instrução do formulário ao lado | `page.tsx:207-216` | Redundância |
| 15 | `scroll-behavior: smooth` global, sem âncoras que justifiquem | `globals.css:20` | T |

## Componentes e interação

| # | Achado | Onde | Tipo |
|---|--------|------|------|
| 16 | Quatro linguagens de ícone: glifos `▾/▸`, `—`, `×`, "A." misturados a SVGs desenhados | `metadata-form.tsx:54`; `page.tsx:136,198`; `error-banner.tsx:32` | P |
| 17 | Link morto: a marca aponta para `/` dentro da própria `/` | `page.tsx:135` | P (`href="#"`) |
| 18 | Rota interna de documentação exposta na navegação e no rodapé do produto ("Sistema de design", "Documentação visual") | `page.tsx:143,275`; `design-system/page.tsx` (2.070 linhas de demo) | T |
| 19 | Shake de 280 ms no erro de formato — animação punitiva, sem propósito informativo | `dropzone.module.css:91,296-307` | P (bounce/elastic) |
| 20 | Contador com zero à esquerda (`01`) — métrica decorativa | `linter-panel.tsx:96` | T |
| 21 | Alvo de toque de 24×24 px no botão de dispensar aviso | `linter-panel.module.css:200-205` | A11y |
| 22 | `<label>` sem `htmlFor`/`id`: clicar no rótulo não foca o campo | `metadata-form.tsx:63-186` | A11y |
| 23 | Feedback de pressão em `scale(0.99)` — imperceptível; o recomendado é 0.95–0.98 | `editorial-button.module.css:79,100,117,136` | P (interação) |
| 24 | Variante `danger` de botão nunca usada; sombra `shadow-xs` em 7 superfícies, criando elevação decorativa | `editorial-button.module.css:119`; cards em `page/dropzone/metadata/linter/download/privacy` | Massa morta |
| 25 | Ícone de 52 px em caixa acima do título do dropzone (padrão "ícone grande acima do heading") | `dropzone.module.css:108-132` | P (mitigado: é alvo de drop, não feature) |

## Copy

| # | Achado | Onde | Tipo |
|---|--------|------|------|
| 26 | "linter ABNT" no botão principal — jargão de engenharia para um estudante de TCC | `page.tsx:185` | T |
| 27 | "Somente o JSON estrutural é enviado ao servidor" — descreve implementação, não comportamento | `page.tsx:188`; `download-action.tsx:59` | T |
| 28 | "processamento 100% client-side via Mammoth.js" como argumento de privacidade | `privacy-seal.tsx:42` | P (jargão como marketing) |
| 29 | Rodapé em sopa técnica: "processamento local via Mammoth.js · normas NBR…" | `page.tsx:272` | T |
| 30 | Rótulos vagos: "Aguardando documento", "Pré-visualização editorial", "Formatação acadêmica" | `page.tsx:199,139`; `document-preview.tsx:16` | T |
| 31 | Status "Backend offline (http://localhost:8000)" em caixa-alta mono, como saída de debug | `page.tsx:147-151` | T |

## Evidência visual

Capturas do estado atual em 1440×1000 (antes): coluna esquerda flutuando sem eixo, painel direito vazio, rodapé no meio da página, cinco acentos e micro-tipografia ilegível. A folha — que é o produto — não aparece em nenhum momento antes do upload.

## Conclusão

O problema não é falta de estilo: é excesso de sinalização de estilo (serifa + papel + caixa-alta + mono + marcas de corte) sem hierarquia. A refatoração remove adorno antes de adicionar qualquer coisa: menos famílias, menos rótulos, menos sombras, uma única camada de contenção e a folha A4 como objeto central.
