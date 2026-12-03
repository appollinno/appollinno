# ICT Asset Manager

Sistema web de gestão de activos de TI (inventário, atribuições a pessoas,
verificações físicas, ciclo de vida e relatórios). O modelo de dados segue as
ferramentas clássicas de *IT asset management*: activos → modelos →
categorias, **estados** com tipo (atribuível / pendente / não utilizável /
arquivado), **check-out / check-in** a pessoas e um **histórico de auditoria**
completo. Foi desenhado para substituir a folha Excel *Country Office Computer
Inventory – Allocation Control*, cujas folhas mensais importa directamente.

![Painel](docs/screenshots/dashboard.png)

## Funcionalidades

| Área | O que faz |
|---|---|
| **Painel** | Totais por estado, atribuídos vs. em stock, custo e NBV, perdas (custo/NBV), idade do parque, modelos mais comuns, stock por localização, actividade recente |
| **Activos** | Lista com pesquisa global, filtros (vista, estado, modelo, localização), ordenação, paginação e exportação CSV; criar/editar/apagar |
| **Check-out / check-in** | Atribuir a uma pessoa (com ACN assinado), devolver para uma localização mudando o estado; só estados *atribuíveis* podem ser entregues |
| **Verificação física** | Regista data e verificador (equivalente ao `v.15/10/26 [CM]` da folha) |
| **Pessoas** | Custodiantes com o equipamento em posse, nº sem ACN e histórico de atribuições; criadas automaticamente na importação |
| **Vistas rápidas** | Atribuídos, prontos a atribuir, pendentes, não utilizáveis, arquivados, **para substituição** (idade ≥ EOL do modelo) e **sem ACN assinado** |
| **Modelos / Localizações / Estados** | Dados de referência editáveis; EOL (meses) por modelo |
| **Importar Excel** | Upload `.xlsx` → escolher folha → pré-visualizar (simulação sem gravar) → importar |
| **Histórico** | Registo de auditoria de todas as acções (quem, quando, o quê) |
| **Acesso** | Login com sessão (cookie httpOnly, password com scrypt); papéis `admin` e `viewer` |

## Como a importação interpreta a folha

| Coluna da folha | Campo |
|---|---|
| Serial Number / Tag Number / Asset Number Pro Ctrl | nº série, etiqueta, nº ERP (chaves de correspondência, por esta ordem) |
| Asset Description / Minor Category | descrição e modelo (fabricante inferido) / categoria |
| In service date, Current Cost, Net Book Value | data em serviço, custo, NBV |
| Fund, Cost Center, Project Number, Business Unit | campos financeiros |
| **Custodian Notes IT** | pessoa *ou* localização, data e iniciais da verificação, ACN assinado — ex. `Nome Apelido - Signed ACN v.31/01 [AM]`, `ICT Office v.16/11/26 [CM]`, `In custody - Maputo Office` |
| **Status** + colunas 0/1 (Potential Loss, ICT for Disposal, ICT office for diagnosis) | estado: `Operational/New` → *Ready to Deploy*; `Demaged/Damaged` → *Damaged*; `Baterry issues` → *Out for Diagnosis*; `Obsolete`; `Unknown` → *Pending Verification*; perda → *Lost / Stolen* |
| Further Comments IT | notas (excepto `CHECKED`) |

Também reconhece o **Assets In Service Report** (ERP) e as folhas de
desktops/retirados. Importar a folha do mês seguinte **actualiza** os activos
existentes e regista no histórico os check-ins/check-outs e mudanças de estado.

> **Privacidade:** a folha real contém nomes de funcionários. Ela e a base de
> dados (`data/`) estão no `.gitignore` e excluídas do build — nunca as
> publique no repositório (que é público). O repositório só contém dados de
> demonstração fictícios.

## Executar localmente

```bash
cd asset-manager
npm install
npm run dev        # http://localhost:3100
```

Login de desenvolvimento: `admin@example.org` / `admin12345`. Na primeira
execução são criados 60 activos fictícios de demonstração; para começar com
os dados reais, vá a **Importar Excel → Zona de perigo → Apagar inventário**
e depois importe a folha mais recente.

```bash
npm test           # testes unitários (parser de custodiantes, mapeamento de colunas)
npm run lint
npm run build
```

## Docker

```bash
cd asset-manager
echo "ADMIN_PASSWORD=uma-password-forte" > .env
docker compose up -d --build   # http://localhost:3000
```

A base de dados SQLite fica no volume `asset-data` (`/data`). Faça backup
com `docker compose cp asset-manager:/data/assets.db ./backup.db`.

## Kubernetes (K3s / AKS / EKS)

`k8s/asset-manager.yaml` cria namespace, Secret, PVC, Deployment (1 réplica,
`Recreate`, probes em `/healthz`, non-root), Service e Ingress. Ajuste a
imagem, a password e o host e aplique:

```bash
kubectl apply -f k8s/asset-manager.yaml
```

## CI/CD

`.github/workflows/asset-manager.yml`: lint → typecheck → testes → build →
imagem Docker (publicada em `ghcr.io/<owner>/ict-asset-manager` em pushes
para `main`).

## Variáveis de ambiente

| Variável | Por omissão | Descrição |
|---|---|---|
| `ASSET_DATA_DIR` | `./data` (`/data` no Docker) | Pasta da base de dados SQLite e uploads temporários |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@example.org` / gerada | Administrador inicial; em produção sem password é gerada uma aleatória e mostrada uma vez nos logs |
| `SEED_DEMO` | `true` | `false` para não criar dados de demonstração |
| `COOKIE_SECURE` | `false` | `true` quando servido por HTTPS |

## Arquitectura

Next.js 16 (App Router, Server Components e Server Actions), TypeScript,
Tailwind CSS v4, SQLite nativo do Node 22 (`node:sqlite`, sem dependências
nativas), `exceljs` para ler `.xlsx`.

```
app/(app)/        páginas autenticadas (painel, activos, pessoas, …)
app/actions.ts    todas as mutações (cada uma valida sessão e papel)
app/api/export    exportação CSV
lib/schema.ts     esquema SQL e estados por omissão
lib/custodian.ts  parser das notas de custodiante e mapeamento de estados (testado)
lib/sheet.ts      detecção do cabeçalho e normalização de células (testado)
lib/importer.ts   importação idempotente (por série → etiqueta → nº ERP)
```

### Limitações conhecidas / próximos passos

- SQLite: uma única réplica. Para alta disponibilidade, migrar para PostgreSQL.
- Sem gestão de utilizadores na interface (só o admin inicial); adicionar
  ecrã de utilizadores e SSO (Entra ID) seria o passo seguinte.
- Sem etiquetas com QR code nem licenças/acessórios/consumíveis.
- `exceljs` depende de uma versão de `uuid` com um aviso `npm audit`
  moderado que não é atingível no uso feito aqui (só leitura).
