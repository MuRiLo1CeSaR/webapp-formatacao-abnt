# Web App Formatação ABNT

Monorepo para editor web de documentos acadêmicos conforme ABNT (NBR 14724 / NBR 10520).

## Stack

- Frontend: Next.js + Mammoth.js (extração client-side de .docx)
- Backend: FastAPI + Pydantic + python-docx (construção do .docx do zero)
- Modelo de execução: OpenCode CLI com DeepSeek V4
- Orquestração: Hermes Agent (Nemotron/NVIDIA NIM)

## Estrutura de pastas

```
webapp-formatacao-abnt/
├── shared/
│   └── schema/
│       ├── contract.schema.json   # JSON Schema (contrato front↔back)
│       ├── contract.ts            # Interfaces TypeScript compartilhadas
│       ├── examples/
│       │   ├── request.example.json   # front → back
│       │   └── response.example.json  # back → front
│       └── README.md
├── frontend/
│   └── nextjs/                    # App Next.js (dropzone custom, UI editorial)
├── backend/
│   └── fastapi/                   # API FastAPI (geração de .docx com python-docx)
├── docs/
├── package.json
└── .gitignore
```

## Deliverables do architect

1. Schema JSON completo (contrato front→back e back→front) — `shared/schema/contract.schema.json`
2. Estrutura de pastas do monorepo — `frontend/nextjs`, `backend/fastapi`, `shared/`
3. Exemplo de payload JSON de entrada e saída — `shared/schema/examples/`

## Quality Gate

- [x] Schema aprovado e válido (Draft 7)
- [x] Estrutura de pastas criada
- [x] Exemplos de payload válidos (validados contra o schema)
- [x] Commitado no repositório
