---
design_system: "mesa-abnt"
version: "2.0.0"
created: "2025-12-06"
revised: "2026-12-07"
status: "em implementação"
source_of_truth: "este arquivo"
---

# DESIGN.md — ABNT Editorial

## 1. Leitura de design

**Público:** estudantes brasileiros de graduação e pós que formatam TCC, dissertação ou artigo às vésperas do prazo, e orientadores que revisam o arquivo antes da banca.

**Tom:** preciso, calmo, impresso. A ferramenta fala como uma secretaria de curso competente — não como um produto de IA, não como um SaaS de produtividade. Nada de entusiasmo, nada de "poderoso". Ela mostra a folha e o que está fora da norma.

**O que o produto é:** uma mesa de trabalho onde a folha A4 é o objeto central e os controles ficam na margem, como anotações de um revisor.

## 2. Por que não existe "marca âncora"

A versão anterior deste documento ancorava o visual na Linear. Isso é o defeito, não a solução: qualquer produto SaaS pode ser "Linear-like", então a identidade seria transferível para outra marca sem quebrar nada — o teste de especificidade falha.

A âncora agora é o próprio objeto do produto: **a página ABNT**. Margem de 3 cm, entrelinha 1,5, corpo 12 pt, título de seção em caixa alta. O que a interface mostra é a norma. Nenhum concorrente genérico pode copiar a composição sem copiar o produto.

**Teste de especificidade:** se a marca fosse trocada por outra sem alterar layout, tipografia e conteúdo, o produto deixaria de fazer sentido — porque a folha, as margens medidas e as referências NBR *são* a interface.

## 3. Tipografia

| Papel | Fonte | Uso |
|-------|-------|-----|
| Display | **Newsreader** (serifada, óptica variável, itálico real) | títulos de página e de seção, nome da marca, legendas em itálico, números de passo |
| Texto e interface | **Instrument Sans** (grotesca variável) | corpo da UI, rótulos, botões, campos, mensagens |
| Documento | fonte escolhida pelo usuário (Times New Roman, Arial, Calibri…) | **somente** dentro da folha simulada — é dado do documento, não cromo da interface |

Sem terceira família. Sem monoespaçada: números usam `font-variant-numeric: tabular-nums`. A mono anterior existia só para sinalizar "técnico" e foi removida.

### Escala

| Token | Valor | Uso |
|-------|-------|-----|
| `--text-2xs` | 0.6875rem / 11px | legenda de rodapé, medidas da folha |
| `--text-xs` | 0.75rem / 12px | rótulos, metadados, contadores |
| `--text-sm` | 0.875rem / 14px | corpo secundário, itens de revisão |
| `--text-base` | 1rem / 16px | corpo da interface |
| `--text-md` | 1.0625rem / 17px | títulos de componente |
| `--text-lg` | 1.25rem / 20px | título de seção |
| `--text-xl` | 1.5rem / 24px | título do painel |
| `--text-2xl` | clamp(1.75rem, 1.4rem + 1vw, 2.25rem) | título de página |

Contraste de hierarquia real: display em 24–36 px contra rótulos em 12 px. Nada de "tudo medium". Pesos disponíveis: 400, 500, 600. O itálico da Newsreader é usado como voz editorial (legendas, referências de norma), nunca como decoração.

## 4. Cor

Uma única cor de destaque: **sépia-tinta** (`--accent`), um marrom-avermelhado de tinta de carimbo. Verde, âmbar e tijolo existem apenas como estados semânticos (sucesso, atenção, erro) e nunca como decoração. O azul-marinho "info" foi removido.

Neutras tintadas no matiz 67–91 (amarelo-quente), croma 0.004–0.024. Não há `#fff` nem `#000` na interface. A folha usa `oklch(99.7% 0.004 91.4)` — branco de papel, não branco de tela.

### Tokens (OKLCH)

| Token | Valor | Hex aprox. | Contraste sobre `--bg` |
|-------|-------|-----------|------------------------|
| `--paper-0` | `oklch(99.7% 0.004 91.4)` | #fffefb | — (folha) |
| `--bg` | `oklch(97.0% 0.007 88.6)` | #f7f5f0 | — |
| `--surface` | `oklch(98.5% 0.007 88.6)` | #fcfaf5 | — |
| `--surface-sunken` | `oklch(94.7% 0.013 86.8)` | #f1ede4 | — |
| `--ink` | `oklch(21.1% 0.005 67.6)` | #1a1816 | 16.2:1 |
| `--text` | `oklch(32.9% 0.013 67.3)` | #3a342e | 11.3:1 |
| `--muted` | `oklch(51.2% 0.019 70.3)` | #6e655b | 5.2:1 |
| `--faint` | `oklch(53.7% 0.021 70.0)` | #766c61 | 4.7:1 |
| `--line` | `oklch(86.3% 0.019 83.1)` | #d8d1c4 | — |
| `--line-soft` | `oklch(90.5% 0.017 84.6)` | #e5dfd3 | — |
| `--accent` | `oklch(40.6% 0.074 38.8)` | #6b3a2a | 8.5:1 |
| `--accent-hover` | `oklch(33.7% 0.062 37.9)` | #522b1f | 11.2:1 |
| `--accent-soft` | `oklch(91.4% 0.019 62.4)` | #ece0d6 | — |
| `--success` | `oklch(48.6% 0.072 151.0)` | #3f6b4a | 5.7:1 |
| `--warn` | `oklch(52.4% 0.096 75.1)` | #8a611f | 5.1:1 |
| `--error` | `oklch(44.2% 0.128 26.7)` | #8c2f2a | 7.5:1 |

Todo texto atinge WCAG AA (≥ 4,5:1). Texto sobre `--accent` usa `--paper-50` com 8,9:1. `--faint` só é usado em texto ≥ 12 px e nunca para informação essencial.

## 5. Espaço e raio

Base de 4 px, mas com três registros declarados — não tudo 16 px:

| Registro | Token | Valor | Uso |
|----------|-------|-------|-----|
| Controle | `--space-1..3` | 4 / 8 / 12 px | dentro de botões, campos e itens de lista |
| Bloco | `--space-4..6` | 16 / 20 / 24 px | padding de seção de formulário, respiro entre campos |
| Estrutura | `--space-8..12` | 40 / 48 / 64 / 80 px | entre colunas, topo do workspace, rodapé |

Raios com variação por área, todos ≤ 6 px:

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-none` | 0 | folha A4, filetes, réguas |
| `--radius-xs` | 2px | campos, etiquetas, botões |
| `--radius-sm` | 3px | blocos e superfícies |
| `--radius-md` | 6px | painel de revisão (maior área) |
| `--radius-full` | 999px | apenas pontos de status de 6 px |

Sem cantos arredondados em tudo, sem `rounded-full` em badges.

## 6. Layout

- Grade de trabalho: `minmax(0, 408px) minmax(0, 1fr)`, intervalo de 48 px. A coluna estreita é a margem de controles; a larga é a mesa.
- Cabeçalho de 64 px, filete inferior, sem navegação de marketing.
- Trilha de passos na coluna de controles: **1 Documento · 2 Dados · 3 Revisão · 4 Baixar**, com o passo atual em tinta e os demais em `--muted` (não `--faint`: aos 12 px o texto precisa de 4,5:1). Números em Newsreader itálico. Sem pílulas, sem barra de progresso.
- Uma única camada de contenção por bloco: a superfície tem borda *ou* sombra, nunca as duas; nenhum card dentro de card.
- Estado inicial: uma folha A4 real (capa + início de introdução) como amostra do produto, com guias de margem 3 cm / 2 cm marcadas. É o "hero": conteúdo concreto, altura definida pelo conteúdo, sem frase centralizada com CTA.
- Formulário em grade de 6 colunas: título e subtítulo ocupam a linha inteira; os demais campos formam pares 3 + 3 (autor/matrícula, instituição/curso, cidade/ano, grau/tipo). Em telas ≤ 640 px tudo vira coluna única.
- Capa: instituição, curso, autor, título e cidade/ano, centralizados, na mesma ordem do .docx gerado. Títulos de seção no corpo do documento são caixa alta e alinhados à esquerda — nunca centralizados.
- Pré-visualização escalável: a folha usa `container-type: inline-size` e todas as medidas internas em `cqw` (1 mm = 0,476 cqw). Em 210 mm ela é 1:1; abaixo disso, reduz proporcionalmente sem overflow. As medidas reais em mm só existem no arquivo exportado e no `@media print`.
- Todo filho de grade/flex com conteúdo variável recebe `min-width: 0`; nomes de arquivo usam `overflow-wrap: anywhere`.

## 7. Movimento

| Situação | Regra |
|----------|-------|
| Pressão de botão | `scale(0.97)`, 120 ms, `--ease-out` |
| Hover | cor/borda/sombra, 160 ms, `--ease-out`; nunca deslocamento vertical |
| Entrada de bloco (arquivo, lista de revisão, folha) | opacidade 0→1 + `translateY(6px)`→0, 220 ms, `--ease-out`, via `@starting-style` |
| Carimbo "conferido" | `clip-path: inset(0 100% 0 0)`→`inset(0)`, 260 ms, `--ease-out`, uma vez por revisão |
| Saída | 160 ms (sempre mais rápida que a entrada) |
| Curvas | `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` |
| Proibido | `ease-in`, bounce, elastic, shake, `transition: all`, animação em propriedades de layout |
| Movimento reduzido | remove transformações; mantém opacidade em 120 ms |

Uma única animação de deleite por fluxo: o carimbo editorial que aparece na primeira página do corpo — nunca na capa — quando a revisão não encontra apontamentos. Tem propósito (confirma o estado), é rara (só no sucesso) e não bloqueia interação.

## 8. Itens da lista anti-slop usados — e por quê

Nenhum item proibido é usado sem justificativa. Os casos de borda:

| Item | Onde | Justificativa |
|------|------|---------------|
| Serifada + grotesca (duas famílias) | todo o produto | Dentro do limite; não é Inter/Roboto/Arial/Open Sans/system-ui. A serifada é o objeto (texto acadêmico), a grotesca é o cromo. |
| Ícone acima do título | dropzone | É um alvo de arrastar, não um card de feature. O ícone é reduzido a 20 px, sem caixa, e o texto é alinhado à esquerda — o padrão "ícone grande + heading centralizado" não ocorre. |
| Branco quase puro | folha A4 | Representa papel impresso. É o único lugar; nenhuma superfície de interface usa branco puro. |
| Fonte "genérica" (Times/Arial) | pré-visualização | É o dado do documento do usuário, não escolha de interface. O produto deve mostrar exatamente a fonte que será exportada. |
| Régua/guia de margem | folha de amostra | Não é decoração: mostra a norma que o produto aplica (3 cm esquerda/superior, 2 cm direita/inferior). |
| Sombras | apenas a folha | A folha é o único objeto elevado. Cards usam filete. |
| Texto justificado | dentro da folha | Exigência da NBR 14724 para o corpo do documento. Fora da folha, todo texto é alinhado à esquerda. |

Removidos sem justificativa possível: mono decorativa, caixa-alta em todos os rótulos, marcas de corte, contador com zero à esquerda, shake de erro, filtro `saturate`, cinco acentos, rota de design system na navegação, glifos como ícones, links mortos e jargão de implementação na copy.

## 9. Copy

Regra: nomear o comportamento concreto e o resultado para o usuário. Termos técnicos só quando o usuário os usa (ABNT, NBR, .docx, entrelinha, margem).

| Antes | Depois |
|-------|--------|
| "Revisar com o linter ABNT" | "Conferir normas ABNT" |
| "Somente o JSON estrutural é enviado ao servidor" | "O .docx fica no seu navegador. Só o texto extraído vai para o servidor." |
| "processamento 100% client-side via Mammoth.js" | "O arquivo é lido no seu navegador." |
| "Aguardando documento" | "Sua folha, antes de começar." + amostra real |
| "Backend offline (http://localhost:8000)" | "O servidor de revisão não respondeu. Inicie o backend e tente de novo." |

Sem slogans "não é X, é Y", sem "potencialize/revolucione/robusto", sem emoji.

## 10. Acessibilidade

- Rótulos associados por `htmlFor`/`id` em todos os campos.
- Foco visível: contorno de 2 px em `--accent` com offset de 2 px; nenhum `outline: none` sem substituto.
- Alvos de toque ≥ 44×44 px (ícones podem ser 16 px, a área clicável não). Exceção única: link inline dentro de frase — a WCAG 2.5.8 isenta alvos em linha; ainda assim recebe padding vertical para ampliar a área.
- Cor nunca é o único diferenciador: severidade sempre tem rótulo textual ("Erro", "Aviso").
- Um `<h1>` por página (visualmente oculto no editor), hierarquia `h1 → h2 → h3` sequencial.
- `aria-current="step"` na trilha de passos; `aria-live` na lista de revisão e no status do dropzone.
- `prefers-reduced-motion` remove deslocamento e mantém opacidade.
- Contraste mínimo AA verificado na seção 4.

## 11. Performance

- Fontes via `next/font/google` (self-hosted no build, sem requisição ao Google em runtime).
- Apenas `transform`, `opacity` e `clip-path` animados.
- Sem `backdrop-filter`, sem `filter` em estados, sem sombras em cascata.
- A folha é escalada por container query, sem JS de medição.
- `content-visibility: auto` nas seções longas da pré-visualização.

## 12. Registro dos estágios

| Estágio | Entrega | Verificação |
|---------|---------|-------------|
| 0 | `docs/auditoria-estagio-0.md` + este documento | revisão humana, sem alteração de código |
| 1 | tokens, fontes, base tipográfica, contraste | contraste calculado; build |
| 2 | estrutura: mesa, folha, formulário, trilha de passos | 1440/768/390 px; sem overflow |
| 3 | componentes, ícones, copy, carimbo | teclado, foco, testes unitários |
| 4 | auto-teste, a11y, performance, diffs | build + testes + e2e + capturas |

## 13. Verificação (07/12/2026)

| Checagem | Resultado |
|----------|-----------|
| Contraste WCAG AA | 0 falhas em 6 estados (inicial, formulário e revisão, em 1440 px e 390 px), medido por script sobre a cor computada de cada nó de texto |
| Rótulos de formulário | 0 campos sem rótulo associado |
| Hierarquia de títulos | 1 `h1`, nenhum salto de nível |
| Overflow horizontal | 0 px em 390, 900 e 1440 px |
| Alvos de toque | todos ≥ 44 px; exceções: o `input[type=file]` visualmente oculto e o link inline "verifique de novo" (isento pela WCAG 2.5.8) |
| Links mortos / `href="#"` | 0 |
| Movimento reduzido | `transform` sai das transições; opacidade e cor permanecem em 120 ms |
| Foco por teclado | primeiro Tab alcança o dropzone com contorno de 2 px |
| Testes unitários | 20/20 |
| Testes de backend | 48/48 |
| E2E | fluxo completo upload → revisão → geração → download, com auditoria de que só JSON trafega |
| Build de produção | conclui sem erro |
| Revisão independente (OpenCode) | 10 achados: 8 corrigidos e verificados; 2 viraram decisão registrada (link inline isento; passo "Baixar" e cor `--muted`) |
| Modelo de IA | Nemotron 3 Ultra (free) · OpenRouter · `nvidia/nemotron-3-ultra-550b-a55b:free` · ativo para planejamento, implementação e revisão (contexto separado) |
