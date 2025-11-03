# **Centro de Custos — Desafio Técnico (Full Stack)**

Aplicação completa para **gestão de custos domésticos** com:
- **Centros de custo** (CRUD)
- **Lançamentos** de **despesas/receitas** (CRUD)
- **Dashboard** com KPIs, gráficos (pizza/linha) e **alertas** (≥ 90% e > 100%)
- **Autenticação** (JWT), **Exportação** (**CSV** e **PDF**), **filtros** por mês/centro
- **UX responsiva** e tema claro

> Credenciais seed: **admin@local / admin123**

---

## Stack

- **Frontend:** React + Vite + TypeScript, Zustand, Axios, Recharts
- **Backend:** Node.js (Express), Prisma ORM, SQLite, Zod, JSON Web Token, PDFKit
- **Dev Runner (raiz):** `concurrently`

---

## Estrutura do Projeto

```
/backend
  ├── prisma/            # schema.prisma, migrations, seed
  ├── src/
  │   ├── controllers/
  │   ├── middlewares/
  │   ├── repositories/  # prisma client
  │   ├── routes/        # auth, users, centers, items, dashboard, reports
  │   └── utils/
  └── .env

/frontend
  ├── src/
  │   ├── api/
  │   ├── pages/         # Dashboard, Centers, Items, Users, Auth
  │   ├── shared/        # FilterBar, etc.
  │   ├── store/         # Zustand (auth, filters, centers)
  │   └── utils/
  └── .env
```

---

## Regras de Negócio

**Centros de Custo**
- Campos: `name`, `type (FIXO|VARIAVEL)`, `monthlyBudget`, `color`
- Alertas:
  - `status` por consumo do orçamento:
    - `DENTRO_DO_ORCAMENTO` (>= 30%)
    - `PERTO_DO_LIMITE` (entre 10% e 30%)
    - `ESTOUROU_ORCAMENTO` (< 10%)

**Itens (lançamentos)**
- Campos: `description`, `value`, `date`, `type (DESPESA|RECEITA)`, `centerId`
- **Não permite despesa em data futura**
- **Valor > 0**
- Ao criar despesa, o backend retorna `overBudgetPercent` quando ultrapassar 100%

**Dashboard**
- Totais por mês e (opcional) por centro
- Série semanal de despesas
- **Saúde financeira**:  
  `saude = (receitas_totais - despesas_totais) / receitas_totais * 100`
  - 🟢 **Saudável** (≥ 30%)
  - 🟡 **Atenção** (10% a 30%)
  - 🔴 **Crítico** (< 10%)
- **Projeção do mês** baseada na média semanal observada

---

## Pré-requisitos

- **Node.js 20+**
- **npm** 10+ (ou pnpm/yarn se preferir)

---

## Como Rodar

### Rodar tudo (API + Web) a partir da raiz
```bash
npm install
npm run dev
# API: http://localhost:3000
# Web: http://localhost:5173
```

### Rodar somente o backend
```bash
cd backend
cp -n .env.example .env 2>/dev/null || true
# Garanta as variáveis (veja seção "Ambiente")
npx prisma generate
npx prisma migrate reset --force
npm run prisma:seed
npm run dev
# http://localhost:3000
```

### Rodar somente o frontend
```bash
cd frontend
cp -n .env.example .env 2>/dev/null || true
npm install
npm run dev
# http://localhost:5173
```

---

## Ambiente (.env)

**backend/.env**
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me"
PORT=3000
```

```env.example
DATABASE_URL="file:./dev.db"
JWT_SECRET=devsupersecret
PORT=3000
```

**frontend/.env**
```env
VITE_API_URL="http://localhost:3000"
```

---

## API — Endpoints Principais

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/users              (protegido)
POST   /api/users              (protegido)
PUT    /api/users/:id          (protegido)
DELETE /api/users/:id          (protegido)
```

**Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@local","password":"admin123"}'
# → { "token":"...", "user":{ "id":1, "name":"Admin", "email":"admin@local" } }
```

Envie o `Authorization: Bearer <token>` nas rotas protegidas.

### Centros de Custo
```
GET    /api/centers
POST   /api/centers
PUT    /api/centers/:id
DELETE /api/centers/:id
```

### Itens (despesas/receitas)
```
GET    /api/items?month=YYYY-MM[&centerId=ID]
POST   /api/items
PUT    /api/items/:id
DELETE /api/items/:id
```

### Dashboard
```
GET    /api/dashboard/summary?month=YYYY-MM[&centerId=ID]
```

### Exportações
```
GET    /api/reports/export.csv?month=YYYY-MM[&centerId=ID]
GET    /api/reports/export.pdf?month=YYYY-MM[&centerId=ID]
```

---

---

## Testes

### Backend (Vitest)
```bash
cd backend
npm run test
# ou: npm run test:watch
```

Coberturas principais:
- Validação de **data futura** para despesas
- Regras de **status** por centro (verde/amarelo/vermelho) baseadas no **% restante**
- Agregações do **dashboard** (totais e série semanal)

### Frontend (Vitest + Testing Library)
```bash
cd frontend
npm run test:frontend
```

Inclui:
- Render e acessibilidade do **FilterBar**

---

## Swagger

- UI: **`/api/docs`**
- Spec JSON: **`/api-docs.json`**

A documentação é registrada com `swagger-ui-express`. O spec descreve `auth`, `centers`, `items`, `dashboard` e `reports` com exemplos dos parâmetros `month` e `centerId`.

---

## Exemplos de cURL

**Criar Centro**
```bash
curl -X POST http://localhost:3000/api/centers \
  -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Supermercado","type":"VARIAVEL","monthlyBudget":1500,"color":"#3E8EDE"}'
```

**Criar Despesa**
```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"description":"Compras","value":370,"date":"2025-11-10","type":"DESPESA","centerId":1}'
# → pode retornar { created: {...}, overBudgetPercent: 102.5 } se houver estouro
```

**Dashboard do mês**
```bash
curl "http://localhost:3000/api/dashboard/summary?month=2025-11" \
  -H "Authorization: Bearer $TOKEN"
```

**Exportar CSV/PDF**
```bash
curl -o relatorio.csv "http://localhost:3000/api/reports/export.csv?month=2025-11" \
  -H "Authorization: Bearer $TOKEN"

curl -o relatorio.pdf "http://localhost:3000/api/reports/export.pdf?month=2025-11" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Frontend

- Login e registro (JWT)
- Filtros globais no topo: **mês** e **centro**
- Botões de **Exportar CSV** e **PDF** usam os filtros ativos
- Tabelas responsivas (stack no mobile)
- Dashboard:
  - KPIs de receitas, despesas, saldo e saúde (%)
  - Pizza por centro (despesas)
  - Linha/coluna semanal (despesas por semana e acumulado)
  - Tabela de centros com **badge**:
    - **Saudável** (verde) para `DENTRO_DO_ORCAMENTO`
    - **Atenção** (amarelo) para `PERTO_DO_LIMITE`
    - **Crítico** (vermelho) para `ESTOUROU_ORCAMENTO`
  - Selo de **90%** quando aplicável

---

## Postman

Arquivos em **`/postman`**:
- `Centro_de_Custos_API.postman_collection.json`
- `Centro_de_Custos_Local.postman_environment.json`

Passos:
1. Importar a **Collection** e o **Environment** no Postman.
2. Ajustar `baseUrl` para `http://localhost:3000`.
3. Executar **Auth → Login** e salvar o **token** em variável `token`.
4. Consumir as rotas com **Authorization: Bearer {{token}}**.

---

## Scripts úteis

**Backend**
```bash
# gerar client Prisma
npx prisma generate

# resetar DB e aplicar migrações
npx prisma migrate reset --force

# popular dados (admin + exemplos)
npm run prisma:seed

# subir API
npm run dev
```

**Frontend**
```bash
npm run dev
```

**Raiz**
```bash
npm run dev   # sobe API e Web juntos
```

---

## Dicas / Problemas comuns
- **concurrently: command not found**: `npm i -D concurrently`.
- **DATABASE_URL ausente**: garanta `backend/.env` com `DATABASE_URL="file:./dev.db"`.
- **JWT**: defina `JWT_SECRET` no `backend/.env`.
- **Seed não roda**: verifique `npx prisma generate` e `npx prisma migrate reset --force`.
- **CORS**: o frontend usa `VITE_API_URL` (por padrão `http://localhost:3000`).
