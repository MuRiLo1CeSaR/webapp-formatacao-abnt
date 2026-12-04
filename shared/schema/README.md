# Contrato de Formatação ABNT — shared/schema

Este diretório contém o contrato de dados (schema) compartilhado entre o frontend (Next.js) e o backend (FastAPI) do Web App de Formatação ABNT.

## Arquivos

| Arquivo | Descrição |
|---------|-----------|
| `contract.schema.json` | JSON Schema (draft-07) do contrato front↔back. Discriminado por `oneOf`: `FormatRequest` (envio) e `FormatResponse` (resposta). |
| `contract.ts` | Interfaces TypeScript espelhando o schema. Usadas no frontend para tipagem e validação client-side. |
| `examples/request.example.json` | Payload de exemplo front→back (monografia completa com todos os tipos de bloco). |
| `examples/response.example.json` | Payload de exemplo back→front (job concluído com metadados do .docx gerado). |

## Cobertura do schema

- **Metadados**: título, autor, instituição, curso, tipo de trabalho, cidade, ano
- **Formatação ABNT**: tamanho de página, orientação, margens (padrão NBR 14724: superior 3 cm, inferior 2 cm, esquerda 3 cm, direita 2 cm), fonte (Arial/Times New Roman, 12 pt), espaçamento 1,5, alinhamento justificado, recuo de 1,5 cm
- **Seções**: capa, resumo, abstract, palavras-chave, sumário, lista de figuras/tabelas, corpo, referências, anexos, apêndices
- **Blocos de conteúdo**: parágrafo, heading (1-3), citação (curta/bloco per NBR 10520), nota de rodapé, tabela (legenda acima), figura (legenda abaixo), equação (LaTeX), quebra de página, lista (ordenada/não ordenada)
- **Elementos especiais**: estilos por bloco, tabelas com cabeçalho, figuras com alt/align, equações numeradas

## Validação

Ambos os exemplos foram validados com `jsonschema` (Draft 7 + FormatChecker) e passaram com sucesso:

```
request.example.json:  VALID
response.example.json: VALID
SCHEMA METASCHEMA:     VALID
```
