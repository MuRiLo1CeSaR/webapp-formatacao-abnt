# Revisão independente — correções a aplicar

Origem: revisão feita no OpenCode sobre `git diff 9f8e4f6..HEAD -- frontend/nextjs`.
Aplicar apenas os itens 1–8. Não alterar testes, docs nem arquivos fora da lista.
Não reformatar código não relacionado. Rodar `npx vitest run` ao final.

## 1. Remover o sticky do painel de controles
`frontend/nextjs/app/page.module.css` — o bloco `@media (min-width: 981px) { .controls { position: sticky; ... } }` deixa o painel mais alto que a viewport e esconde o botão principal.
Ação: remover o bloco inteiro do media query, mantendo `.controls { display:flex; flex-direction:column; gap:...; min-width:0 }`.

## 2. Alvo de toque do fechar do banner
`frontend/nextjs/components/error-banner.module.css` — `.dismiss` mede 1.5rem (24 px).
Ação: `width: 2.75rem; height: 2.75rem;`, remover as margens negativas, manter o ícone em 0.875rem. Não mudar o layout do banner além disso.

## 3. Foco visível nos campos
`frontend/nextjs/components/metadata-form.module.css` — `.input:focus, .select:focus, .textarea:focus` usam `outline: none` e só uma borda de 1 px.
Ação: manter o `box-shadow` de halo, mas adicionar uma regra separada
`.input:focus-visible, .select:focus-visible, .textarea:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }`
e remover `outline: none` da regra `:focus` (o navegador aplica o outline global somente em focus-visible; a borda accent continua como reforço).

## 4. Contraste dos passos concluídos
`frontend/nextjs/app/page.module.css` — `.step[data-state="done"] { opacity: 0.85 }` reduz o contraste de texto de 12 px para ~3,8:1.
Ação: remover a linha `opacity: 0.85`.

## 5. (não aplicar — decidido em contrário)

## 6. Título da seção na amostra
`frontend/nextjs/components/sheet.module.css` — `.sectionTitle` está `text-align: center`, mas o gerador e a pré-visualização usam à esquerda.
Ação: trocar para `text-align: left`.

## 7. Fonte do documento na pré-visualização inteira
`frontend/nextjs/components/document-preview.tsx` — a folha herda Arial fixo, então capa e título de seção ignoram a fonte escolhida.
Ação: no `<div className={sheet.sheet}>` do `DocumentPreview`, adicionar `style={{ fontFamily: formatting.font.family }}`. Não alterar o `SpecimenSheet`.

## 8. Erro de validação classificado como falha crítica
`frontend/nextjs/app/page.tsx` — ao faltarem dados obrigatórios, `setApiError` é chamado sem `status`, e o banner mostra "Não foi possível concluir".
Ação: nesse ramo, passar `status: 422` para o banner usar a variante "Revise os dados".

## 9. Branco de papel usado como superfície de UI
`frontend/nextjs/components/dropzone.module.css` — `--paper-0` aparece no hover da zona (linha ~31) e no fundo do chip "Selecionar arquivo" (linha ~111). O contrato reserva `--paper-0` para a folha.
Ação: zona em repouso com `background-color: var(--bg)`; hover com `var(--surface)`; chip de ação com `var(--surface)`.

## Critérios de aceite
- `npx vitest run` passa (20 testes).
- Nenhuma ocorrência de `--paper-0` em `dropzone.module.css`.
- Nenhum `position: sticky` em `page.module.css`.
- `.dismiss` com 2.75rem.
- Resumo final: lista de arquivos alterados e o que mudou em cada um.
