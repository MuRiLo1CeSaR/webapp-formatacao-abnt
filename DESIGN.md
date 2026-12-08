---
design_system: "ficha-de-banca"
version: "3.0.0"
created: "2026-12-07"
status: "estágio 1 — aguardando aprovação"
source_of_truth: "este arquivo"
supersedes: "2.0.0 (mesa-abnt)"
---

# DESIGN.md — ABNT Editorial

## 0. Assinatura preservada (não negociável)

| Item | Valor |
|---|---|
| Nome | **ABNT Editorial** — grafia exata |
| Logo | folha A4 com filete de margem a 3 cm e três linhas de texto (`BrandMark`, path data original extraído sem redesenho) |
| Domínio | formatação de documentos acadêmicos brasileiros — NBR 14724 / 10520 / 6027 |
| Público | graduandos e pós-graduandos às vésperas do prazo; orientadores revisando antes da banca |
| Proposta | lê o `.docx` no navegador, lista o que está fora da norma e gera o `.docx` formatado |
| Tom | Preciso, calmo, impresso. Fala como uma secretaria de curso competente: mostra a folha e o que está fora da norma, sem entusiasmo e sem jargão de produto. |
| Contratos | rota única `/`; `GET /health`, `POST /lint`, `POST /format`; JSON em `shared/schema/` |

Nada além desta tabela sobrevive da versão anterior.

## 1. Conceito

**Uma última revisão de banca: a folha é a prova, e a interface é a ficha de conferência que o orientador preenche na margem — cada exigência da norma vira um item verificável.**

O produto não é um wizard, nem um dashboard, nem uma landing page. É uma ficha de revisão com a prova ao lado. O estado do trabalho é legível de relance porque a ficha tem itens, não cards; a folha tem margens, não ilustrações.

## 2. Referências visuais (humanas, reais)

| Referência | O que absorvo | O que ignoro |
|---|---|---|
| **Cosac Naify** (editora brasileira, 1995–2015) | miolo de livro com grade rígida, tipografia como conteúdo, capa que não compete com o texto | o experimentalismo de capa, que não serve a uma ferramenta |
| **Penguin Composition Rules, Jan Tschichold (1947)** | margens medidas, hierarquia por escala e peso, página como unidade de decisão | o ornamento de época e as molduras |
| **Le Monde — edição impressa** | grade editorial densa, filetes finos, contraste de escala sem decoração | a policromia e a fotografia editorial |
| **iA Writer** | chrome mínimo; a tipografia e a página são o produto; nada de cromo que dispute atenção | o minimalismo monocromático como estética, que viraria tendência |
| **Klim Type Foundry — espécimes de Tiempos/Söhne** | prova tipográfica como linguagem: escala, entrelinha e números tabulares visíveis | o catálogo de pesos como vitrine |

Nenhuma referência é "SaaS minimalista". O que une as cinco é **página, margem e hierarquia** — o vocabulário do objeto do produto.

## 3. Tipografia

| Papel | Fonte | Uso |
|---|---|---|
| Voz da norma | **Literata** (serifada variável, tamanhos ópticos, itálico real) | títulos, nome da marca, números de item, legendas de norma |
| Voz do formulário | **Public Sans** (grotesca, desenhada para UI densa) | corpo da interface, rótulos, campos, lista de conferência, botões |
| Dado do documento | fonte do `.docx` do usuário (Times New Roman, Arial, Calibri…) | **somente** dentro da prova — é dado, não cromo |

**Justificativa:** a oposição é semântica, não decorativa. Literata foi desenhada para leitura longa em tela e carrega a autoridade do texto normativo; Public Sans nasceu para interface administrativa em corpo pequeno, com aberturas largas e números tabulares. A serifada fala pela norma, a grotesca preenche a ficha. Duas famílias, nenhuma terceira. Sem monoespaçada em lugar nenhum.

### Escala

| Token | Valor | Uso |
|---|---|---|
| `--text-2xs` | 0.6875rem / 11px | metadados da prova, medidas de margem |
| `--text-xs` | 0.75rem / 12px | rótulos, itens de conferência, contadores |
| `--text-sm` | 0.875rem / 14px | corpo secundário, mensagens |
| `--text-base` | 1rem / 16px | corpo da interface, campos |
| `--text-lg` | 1.25rem / 20px | título de bloco |
| `--text-xl` | 1.5rem / 24px | título de etapa |
| `--text-2xl` | clamp(1.75rem, 1.4rem + 1vw, 2.5rem) | título da ficha |

Pesos: 400, 500, 600. Tracking é específico por tamanho: `-0.02em` acima de 24 px, `0` no corpo, `+0.01em` em 11–12 px. Entrelinha inversa ao tamanho: 1.08 no display, 1.5 no corpo, 1.35 na lista densa.

## 4. Cor

Paleta de marca validada preservada. Um único destaque real — **sépia-tinta**, marrom-avermelhado de carimbo. Verde, âmbar e tijolo existem só como estado semântico. Sem `#000`, sem `#fff`; neutras tintadas no matiz 67–91.

### Tokens semânticos (OKLCH)

| Token | Valor | Hex aprox. | Contraste |
|---|---|---|---|
| `--proof` | `oklch(99.7% 0.004 91.4)` | #fffefb | — (folha) |
| `--bg` | `oklch(97.0% 0.007 88.6)` | #f7f5f0 | — |
| `--surface` | `oklch(98.5% 0.007 88.6)` | #fcfaf5 | — |
| `--sunken` | `oklch(94.7% 0.013 86.8)` | #f1ede4 | — |
| `--ink` | `oklch(21.1% 0.005 67.6)` | #1a1816 | 16.2:1 |
| `--text` | `oklch(32.9% 0.013 67.3)` | #3a342e | 11.3:1 |
| `--muted` | `oklch(51.2% 0.019 70.3)` | #6e655b | 5.2:1 |
| `--faint` | `oklch(53.7% 0.021 70.0)` | #766c61 | 4.7:1 — só ≥ 12 px |
| `--line` | `oklch(86.3% 0.019 83.1)` | #d8d1c4 | — |
| `--accent` | `oklch(40.6% 0.074 38.8)` | #6b3a2a | 8.5:1 |
| `--accent-hover` | `oklch(33.7% 0.062 37.9)` | #522b1f | 11.2:1 |
| `--accent-soft` | `oklch(91.4% 0.019 62.4)` | #ece0d6 | — |
| `--success` | `oklch(48.6% 0.072 151.0)` | #3f6b4a | 5.7:1 |
| `--warn` | `oklch(52.4% 0.096 75.1)` | #8a611f | 5.1:1 |
| `--danger` | `oklch(44.2% 0.128 26.7)` | #8c2f2a | 7.5:1 |

Texto sobre `--accent` usa `--proof` (8.9:1). Cor nunca é o único diferenciador: severidade sempre traz rótulo ("Erro", "Aviso", "Conforme").

## 5. Espaço — escala não linear

Base 4, mas com saltos deliberados; nenhum ritmo de "tudo 16 px".

| Token | Valor | Registro |
|---|---|---|
| `--space-1` | 4px | dentro de rótulo/linha de item |
| `--space-2` | 6px | entre item e sua nota |
| `--space-3` | 10px | padding de campo e item denso |
| `--space-4` | 16px | entre campos de um mesmo grupo |
| `--space-5` | 24px | entre grupos da ficha |
| `--space-6` | 36px | entre blocos de etapa |
| `--space-7` | 56px | topo e base da prova |
| `--space-8` | 84px | entre ficha e prova |
| `--space-9` | 120px | margem de página em telas largas |

## 6. Raio — variação por área

| Token | Valor | Onde | Por quê |
|---|---|---|---|
| `--radius-0` | 0 | prova A4, filetes, células de tabela | papel e régua não têm canto arredondado |
| `--radius-1` | 2px | campos, rótulos, botões | controle: quase reto, legível |
| `--radius-2` | 5px | painéis, popovers, banner | superfície de interface |
| `--radius-3` | 12px | folhas suspensas / toasts | movimento, área provisória |
| `--radius-pill` | 999px | **somente** o ponto de estado de 6 px | exceção declarada, não badge |

Nada de `rounded-full` em chips, tags ou avatares.

## 7. Movimento — uma duração, uma curva, uma intenção

| Parâmetro | Valor |
|---|---|
| Duração | **160 ms** (tudo: press, hover, entrada, saída) |
| Curva | `cubic-bezier(0.22, 1, 0.36, 1)` — ease-out forte |
| Intenção | **confirmar mudança de estado sem competir com a leitura** |

Regras derivadas:

- Só `transform` e `opacity`. Nunca `transition: all`, nunca propriedade de layout.
- Pressão: `scale(0.97)` no `:active`, no mesmo 160 ms.
- Entrada de bloco: `opacity 0→1` + `translateY(6px)→0` via `@starting-style`. Nunca `scale(0)`.
- Saída: opacidade apenas, mesmo 160 ms — sem deslocamento.
- Hover só em `@media (hover: hover) and (pointer: fine)`; em toque, sem hover falso.
- `prefers-reduced-motion`: remove todo `transform`, mantém opacidade.
- Interrupção: toda transição parte do valor apresentado atual (sem salto ao reverter), conforme `apple-design` §3.
- Delight único do produto: o carimbo "Conferido" na prova, uma vez por revisão limpa — `opacity` + `translateY(2px)`, sem shake, sem bounce.

## 8. Densidade — por tarefa, não por seção

| Área | Registro | Por quê |
|---|---|---|
| Ficha de conferência, metadados, barra de documento | **denso** — 6–10 px, 12–13 px de texto | o usuário varre muitos itens curtos e compara; espaço aqui é atrito |
| Prova A4 e área de leitura | **arejado** — 56–120 px | a folha é objeto de leitura; precisa de silêncio ao redor |
| Cabeçalho, estado inicial, confirmação final | **arejado** | poucos elementos, uma decisão por vez |

Regra: **comparar → denso; ler → arejado.** Nenhuma seção repete o ritmo da anterior só por simetria.

## 9. Layout

- A ficha é a espinha vertical (rola); a prova fica presa (`sticky`) ao lado em telas ≥ 980 px. No mobile, prova primeiro, ficha abaixo.
- Estado inicial: a folha de amostra **e** o primeiro item da ficha visíveis ao mesmo tempo. Nunca hero centralizado com frase + CTA.
- Uma única camada de contenção por bloco: borda **ou** sombra, nunca as duas. Sem card dentro de card.
- Grade da ficha: 6 colunas; título ocupa 6, pares de metadados alternam 4+2 / 3+3 / 2+4. Ritmo irregular, nunca sete linhas idênticas.
- Medidas A4 reais só na prova (container query + `cqw`) e no `@media print`. Sem JS de medição.
- Todo filho de grade/flex com conteúdo variável recebe `min-width: 0`; nomes de arquivo usam `overflow-wrap: anywhere`.

## 10. Copy

Nomear comportamento concreto e resultado. Termos técnicos só quando o usuário os usa (ABNT, NBR, .docx, entrelinha).

| Proibido | Em vez disso |
|---|---|
| "potencialize", "revolucione", "seamless", "robusto" | o que a ferramenta faz, em uma frase |
| "Não é X, é Y" | afirmação direta com número ou comportamento |
| jargão de implementação (Mammoth.js, client-side, JSON) | "O arquivo é lido no seu navegador. Só o texto extraído vai para o servidor." |
| claim sem número | "margens 3 cm / 2 cm, entrelinha 1,5, corpo 12 pt" |

## 11. Acessibilidade (herdada, não opcional)

- Um `<h1>` por página; hierarquia sequencial.
- Foco visível: 2 px em `--accent`, offset 2 px.
- Alvos ≥ 44×44 px; exceção só link inline (WCAG 2.5.8), com padding vertical.
- Rótulos associados por `htmlFor`/`id`; inputs em 16 px (sem zoom no iOS).
- `aria-live` na lista de conferência e no status; `aria-current="step"` onde houver etapa.
- Contraste AA em todo texto; `--faint` só ≥ 12 px e nunca para informação essencial.

## 12. Critérios de aceite deste estágio

- [ ] Conceito em uma frase, sem adjetivo de marketing.
- [ ] 5 referências humanas verificáveis, nenhuma "estilo minimalista".
- [ ] Paleta OKLCH com 1 destaque + neutras tintadas + sucesso/aviso/perigo.
- [ ] Par tipográfico real, fora da lista proibida, com justificativa.
- [ ] Espaço não linear, raio com variação por área.
- [ ] Movimento com 1 duração, 1 curva, 1 intenção.
- [ ] Densidade justificada por tarefa.
- [ ] Nenhum item da kill list usado como solução.

## 13. Registro de estágios

| Estágio | Entrega | Status |
|---|---|---|
| 0 | assinatura + paleta + decisão de demolição | aprovado |
| 1 | este documento | **aguardando aprovação** |
| 2 | fundação: tokens, fontes, reset, primitivas | pendente |
| 3 | componentes base em `/lab` | pendente |
| 4 | página principal | pendente |
| 5 | auditoria, a11y, performance, CHANGELOG | pendente |
