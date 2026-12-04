# Sistema de Design — ABNT Editorial

Documentação visual do sistema que sustenta o Web App de Formatação ABNT.
A rota `/design-system` renderiza todos os tokens e componentes descritos aqui.

> **Princípio editorial:** a interface não compete com o documento. O texto
> acadêmico é a matéria principal; a UI é papel, tinta e filete.

---

## 1. Decisões de design

| Decisão | Motivo |
| --- | --- |
| Fundo `#F7F5F0`, nunca branco puro | Reduz a fadiga visual e aproxima a tela do papel de livro. O branco puro fica reservado a destaques impossíveis de simular com papel. |
| Serifa Crimson Text nos títulos | Dá voz autoral e acadêmica. É uma serifa de leitura, não uma display decorativa. |
| IBM Plex Sans no corpo e na interface | Sans humanista com boa legibilidade em tamanhos pequenos, sem o aspecto genérico de fonte de sistema. |
| Acento sépia `#6B3A2A` | Evoca tinta de impressão e encadernação. Substitui o azul de SaaS genérico. |
| Raios de 2–4 px | Cantos quase retos comunicam precisão editorial; nada de cartões “bolha”. |
| Sombras de baixa opacidade | Profundidade sugerida, não dramatizada. Sombra forte é sinal de interface genérica. |
| Caixa alta com tracking amplo em metadados | Cria hierarquia tipográfica sem aumentar peso ou usar cores gritantes. |
| Estados semânticos com cores próprias | Erro, aviso e informação são distinguíveis por cor **e** por posição/estrutura. |

**O que evitamos deliberadamente:** Tailwind, componentes de biblioteca, branco
puro, gradientes coloridos, sombras difusas grandes, pills, emojis, ícones
coloridos, azul `#007BFF`, fontes padrão do navegador.

---

## 2. Paleta

### Base

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-bg` | `#F7F5F0` | Fundo global da aplicação |
| `--color-bg-deep` | `#F1EDE4` | Palco de componentes, contraste sutil |
| `--color-surface` | `#FCFAF5` | Papel de cartões, painéis, folha |
| `--color-surface-sunken` | `#F1EDE4` | Hover de botões ghost, áreas rebaixadas |
| `--color-surface-tint` | `#EFE8DB` | Tinta de superfície alternativa |

### Tinta e texto

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-ink` | `#1A1816` | Títulos, texto de maior hierarquia |
| `--color-text` | `#3A342E` | Corpo de texto corrente |
| `--color-muted` | `#6E655B` | Texto secundário, descrições |
| `--color-faint` | `#766C61` | Metadados, legendas, microcopy |
| `--color-inverse-text` | `#FCFAF5` | Texto sobre faixas escuras |

### Acento e semântica

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-accent` | `#6B3A2A` | CTA primário, links, filetes de destaque |
| `--color-accent-hover` | `#4E2A1E` | Hover do acento |
| `--color-accent-pressed` | `#2C1A13` | Estado pressionado |
| `--color-accent-soft` | `#EADFD3` | Fundo tintado, seleção de texto |
| `--color-success` | `#3F6B4A` | Arquivo válido, estado limpo |
| `--color-warn` | `#8A611F` | Avisos de formatação |
| `--color-error` | `#8C2F2A` | Erros, rejeição de arquivo |
| `--color-info` | `#3A5566` | Informações e referências |
| `--color-focus` | `#A85D24` | Anel de foco visível |

### Linhas

`--color-line` `#D8D1C4` · `--color-line-soft` `#E5DFD3` ·
`--color-line-strong` `#BDB3A4`

---

## 3. Tipografia

### Famílias

```css
--font-serif: "Crimson Text", Georgia, serif;
--font-sans: "IBM Plex Sans", system-ui, -apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas,
  monospace;
```

As fontes são carregadas no `<head>` de `app/layout.tsx` via Google Fonts,
com `display=swap`. Se a rede falhar, as pilhas de fallback continuam
editoriais (Georgia / system-ui), nunca uma serifa de sistema genérica.

### Escala

| Token | Rem | px | Uso |
| --- | --- | --- | --- |
| `--text-xs` | 0.75 | 12 | Metadados, legendas |
| `--text-sm` | 0.875 | 14 | Descrições, itens de aviso |
| `--text-base` | 1 | 16 | Corpo padrão |
| `--text-md` | 1.125 | 18 | Lead paragraphs |
| `--text-lg` | 1.3125 | 21 | Título de painel, prompt da dropzone |
| `--text-xl` | 1.625 | 26 | Títulos de componente |
| `--text-2xl` | 2 | 32 | Títulos de seção |
| `--text-3xl` | 2.5 | 40 | Títulos de página |
| `--text-4xl` | 3.25 | 52 | Display / hero |

Entrelinhas: `1.08` (display), `1.22` (títulos), `1.55` (corpo),
`1.7` (texto longo), `1.9` (respiro).

Pesos: 400, 500, 600, 700. Tracking: `-0.015em` para serifa display,
`0.12em` para caixa alta de metadados.

---

## 4. Espaço, forma e sombra

- Grade base de **4 px**; escala `--space-1` (4 px) a `--space-12` (96 px).
- Largura de página `1160px`; largura de leitura `68ch`; página de preview `1200px`.
- Raios: `2px` (`xs`), `3px` (`sm`), `4px` (`md`). Círculos completos apenas
  em dots de severidade e status.
- Sombras:
  - `--shadow-xs` — filete de profundidade;
  - `--shadow-sm` — hover discreto;
  - `--shadow-md` — drag ativo / dropdown;
  - `--shadow-lg` — folha de documento na home.

---

## 5. Componentes

### 5.1 Dropzone

**Arquivo:** `components/dropzone.tsx` + `components/dropzone.module.css`

| Prop | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `accept` | `string` | `".docx"` | Extensões ou MIME types separados por vírgula |
| `onFileChange` | `(file: File) => void` | — | Recebe o primeiro arquivo válido |
| `disabled` | `boolean` | `false` | Desabilita clique, teclado e drop |
| `multiple` | `boolean` | `false` | Permite múltipla seleção no picker; o callback recebe o primeiro válido |
| `onClear` | `() => void` | — | Opcional, espelha a remoção do arquivo |
| `id` | `string` | — | Id opcional para integração com formulário |

**Estados visuais**

1. **Idle** — borda tracejada, papel claro, cantos com marcas de corte.
2. **Hover** — borda e marcas em sépia, ícone desce 2 px, elevação de 1 px.
3. **Drag-active** — borda sólida sépia, fundo `accent-soft`, escala 1.008,
   ícone invertido, texto “Solte para carregar”.
4. **Reject** — borda e fundo de erro, ícone ×, leve tremor de 280 ms.
5. **Selected** — barra de arquivo com nome, tamanho e botão “Remover”.

**Uso**

```tsx
"use client";

import { useState } from "react";
import { Dropzone } from "@/components/dropzone";

export function UploadStep() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <Dropzone
      accept=".docx"
      onFileChange={setFile}
      onClear={() => setFile(null)}
    />
  );
}
```

**Acessibilidade**

- A área visível tem `role="button"`, `tabIndex={0}` e
  `aria-label="Solte o arquivo .docx aqui ou clique para selecionar"`.
- `Enter` e `Espaço` abrem o seletor.
- O input nativo é `position: absolute`, `opacity: 0`, 1×1 px, `tabIndex={-1}`
  e `aria-hidden="true"` — existe apenas como mecanismo, nunca como UI.
- Seleção e rejeição são anunciadas por `role="status"` + `aria-live="polite"`.
- O botão “Remover” tem rótulo acessível com o nome do arquivo.

**Validação**

Extensão (`.docx`, `.pdf`…), MIME exato (`application/pdf`) e wildcard
(`image/*`) são aceitos. Extensões comuns são mapeadas para MIME para permitir
validação durante o `dragover`, quando o navegador ainda não expõe o arquivo.

### 5.2 Editorial Button

**Arquivo:** `components/editorial-button.tsx` + `.module.css`

```tsx
<EditorialButton variant="primary" size="md" fullWidth>
  Gerar documento
</EditorialButton>
```

Variantes: `primary` (sépia), `secondary` (outline), `ghost` (texto),
`danger` (tijolo). Tamanhos: `sm` (34 px), `md` (42 px), `lg` (50 px).
`fullWidth` ocupa 100%.

Interação: sombra aparece apenas no hover, `translateY(-1px)` no hover,
`scale(0.99)` no clique, foco com anel de 2 px + halo de 3 px. Desabilitado
reduz opacidade sem perder contraste do rótulo.

### 5.3 Linter Panel

**Arquivo:** `components/linter-panel.tsx` + `.module.css`

```tsx
const items = [
  {
    id: "margin-left",
    severity: "error" as const,
    message: "A margem esquerda deve ter 3 cm em todas as páginas.",
    rule: "NBR 14724",
  },
];

<LinterPanel items={items} />
```

Cada item tem faixa lateral de 2 px, dot de severidade, mensagem, rótulo
(“Erro”, “Aviso”, “Informação”) e referência de norma em serifa itálica.
Ações: dispensar item (×) e “Limpar todos”. Estado vazio exibe “Nenhum aviso
no momento” com ícone de verificação em verde-musgo.

O componente mantém os itens dispensados internamente. O pai continua dono da
lista (`items`); callbacks opcionais `onDismiss` e `onClear` permitem sincronizar
com o backend/linter.

### 5.4 Privacy Seal

**Arquivo:** `components/privacy-seal.tsx` + `.module.css`

Selo visível com ícone de escudo, texto em caixa alta
**“arquivo nunca sai do navegador”** e microcopy serifada
“processamento 100% client-side via Mammoth.js”. Borda fina, fundo papel,
raio de 3 px. Usa `role="note"` e `aria-label="Selo de privacidade"`.

---

## 6. Acessibilidade

- **Foco visível:** anel `2px` em `--color-focus` com offset `3px`; botões
  adicionam halo `3px` translúcido.
- **Teclado:** dropzone, botões, dispensar e limpar são todos alcançáveis;
  ordem de tabulação natural; nenhum handler depende apenas de mouse.
- **Contraste:** tinta `#1A1816` e texto `#3A342E` sobre `#F7F5F0`/`#FCFAF5`
  superam 4,5:1. Metadados usam `--color-faint` calibrado em 4,7:1; texto
  auxiliar usa `--color-muted` em tamanhos ≥ 12 px.
- **Semântica:** `section` + `aria-labelledby`, `ul role="list"`, botões com
  `aria-label` descritivo, região `aria-live` para status de arquivo.
- **Movimento:** todas as animações respeitam `prefers-reduced-motion`.
- **Zoom:** layout fluido até 320 px; nenhum texto em imagens.

---

## 7. Por que não parece genérico

1. **A metáfora é editorial, não dashboard.** O fundo é papel, a tipografia é
   serifada e os elementos usam filetes e marcas de corte, não cards flutuantes.
2. **A cor tem origem material.** Sépia, musgo, ocre e tijolo vêm de impressão
   e encadernação; não há azul de provedor nem gradiente de startup.
3. **A hierarquia é tipográfica.** Tamanho, caixa, tracking e itálico carregam
   a maior parte da informação. Cor é acento, não muleta.
4. **O detalhe é contido.** Raios de 2–4 px, sombras quase imperceptíveis,
   transições de 120–280 ms. O sistema parece desenhado, não montado.
5. **PT-BR com voz.** “Avisos de formatação”, “Limpar todos”, “arquivo nunca
   sai do navegador” — a linguagem é específica do domínio acadêmico.

---

## 8. Estrutura de arquivos

```text
app/
  design-tokens.css          # fonte única de verdade
  globals.css                # reset + base editorial
  layout.tsx                 # html lang="pt-BR", fontes, metadata
  page.tsx                   # home
  page.module.css
  design-system/
    page.tsx                 # rota /design-system
components/
  dropzone.tsx
  dropzone.module.css
  editorial-button.tsx
  editorial-button.module.css
  linter-panel.tsx
  linter-panel.module.css
  privacy-seal.tsx
  privacy-seal.module.css
  design-system-preview.tsx
  design-system-preview.module.css
docs/
  design-system.md
```

---

## 9. Verificação

```bash
npx tsc --noEmit
npx next build
```

A rota `/design-system` deve compilar como página estática/client bundle sem
erros de tipo ou de CSS Modules.
