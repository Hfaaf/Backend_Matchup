# Match Up — Backend

Backend REST em TypeScript para a plataforma Match Up, desenvolvida como projeto acadêmico do Senac. O frontend Next.js usa dados mockados; esta API substitui a persistência local por MongoDB e aplica autenticação, autorização e regras de Match.

## Pré-requisitos

- Node.js 20+
- MongoDB 7+ local ou MongoDB Atlas
- npm

## Instalação

```bash
cd backend
npm ci
cp .env.example .env
npm run dev
```

No PowerShell, copie o arquivo de exemplo com:

```powershell
Copy-Item .env.example .env
```

A API inicia em `http://localhost:4000`. Frontend Next.js normalmente roda em `http://localhost:3000`.

Antes de iniciar, configure `MONGODB_URI` no `.env` para apontar para uma instância MongoDB acessível. Gere um segredo para `JWT_SECRET` (por exemplo, com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`) e adicione-o ao `.env`. Para usar a análise de IA, informe sua chave em `GEMINI_API_KEY`. Não use valores de exemplo em produção.

## Variáveis de ambiente

| Variável | Exemplo | Uso |
|---|---|---|
| NODE_ENV | development | Ambiente da aplicação |
| PORT | 4000 | Porta HTTP |
| MONGODB_URI | mongodb://127.0.0.1:27017/matchup | Conexão MongoDB |
| JWT_SECRET | segredo longo aleatório | Assinatura dos tokens; não use o valor do exemplo em produção |
| JWT_EXPIRES_IN | 7d | Validade do token |
| CORS_ORIGIN | http://localhost:3000 | Origem permitida; use lista separada por vírgulas ou `*` |
| GEMINI_API_KEY | vazio | Chave da API do Google Gemini |
| GEMINI_BASE_URL | https://generativelanguage.googleapis.com/v1beta | URL base da API Gemini |
| GEMINI_MODEL | gemini-2.5-flash | Modelo Gemini utilizado |

## Estrutura

```text
src/
  app.ts             configuração Express, segurança e rotas
  server.ts          inicialização
  config/            ambiente e MongoDB
  middlewares/       autenticação e erros
  models/            schemas Mongoose
  routes/            endpoints REST
  services/          regras reutilizáveis de autenticação
  validations/       schemas Zod
tests/                testes Vitest/Supertest
```

## Banco de dados

- **User**: e-mail, senha criptografada, papel e recuperação de senha.
- **Startup**: dados institucionais, métricas, rodada, compliance e preferências.
- **Investor**: tese, cheque, capacidade, verticais, exclusões e compliance.
- **Interaction**: interesse, rejeição ou favorito de um usuário sobre outro.
- **Match**: relacionamento único entre startup e investidor criado por interesse mútuo.
- **Conversation**: conversa privada associada a um Match.
- **Message**: mensagens enviadas pelos participantes.
- **Notification**: eventos de Match, mensagem e interação.

Não é necessário executar migrações: os índices e coleções são criados pelo Mongoose ao usar a aplicação.

## Autenticação

Envie o token recebido no cadastro/login:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

Os tokens não são armazenados no servidor. O cliente deve removê-los no logout.

## Endpoints

### Saúde

- `GET /api/health` — estado da API.

### Autenticação

- `POST /api/auth/register` — body `{ "email": "...", "password": "..." }`.
- `POST /api/auth/login` — body `{ "email": "...", "password": "..." }`.
- `POST /api/auth/logout` — protegido; logout client-side.
- `GET /api/auth/me` — protegido.
- `PUT /api/auth/role` — protegido; body `{ "role": "startup" | "investidor" }`.
- `POST /api/auth/password-reset/request` — body `{ "email": "..." }`.
- `POST /api/auth/password-reset` — body `{ "token": "...", "password": "..." }`.

Exemplo de resposta de cadastro/login:

```json
{
  "token": "eyJ...",
  "user": { "id": "...", "email": "usuario@matchup.com", "role": "startup" }
}
```

### Perfis

- `GET /api/profiles/me` — perfil do usuário autenticado.
- `PUT /api/profiles/startup` — protegido e exclusivo para usuário startup.
- `PUT /api/profiles/investor` — protegido e exclusivo para usuário investidor.
- `GET /api/profiles/startups/:id` — perfil público autorizado após autenticação.
- `GET /api/profiles/investors/:id` — perfil público autorizado após autenticação.

Exemplo mínimo de startup:

```json
{
  "name": "FinFlow",
  "stage": "Seed",
  "pitch": "Conciliação financeira com IA",
  "vertical": "FinTech",
  "location": "São Paulo, SP",
  "amount": "R$ 1.500.000",
  "isPublished": true
}
```

Exemplo mínimo de investidor:

```json
{
  "name": "Carlos Mendes",
  "investorType": "Investidor Anjo (PF)",
  "location": "São Paulo, SP",
  "amount": "R$ 250.000",
  "verticals": ["Fintech & Open Finance"],
  "stages": ["Seed"]
}
```

### Pesquisa e Deal Flow

- `GET /api/search?q=fintech&stage=Seed&page=1&limit=20` — protegido.

Startups veem investidores; investidores veem startups publicadas. Suporta busca textual, estágio, paginação e ordenação por criação.

### Interações e Matches

- `POST /api/matches/interactions` — body `{ "targetUserId": "ObjectId", "action": "interest" }`.
- `GET /api/matches` — Matches do usuário.
- `GET /api/matches/interactions` — histórico de interações.

Ações válidas: `interest`, `pass`, `favorite`. Um Match é criado apenas quando os dois usuários registram interesse. Índice único impede Match duplicado.

### Chat

- `GET /api/chat/conversations` — conversas dos Matches válidos.
- `GET /api/chat/conversations/:id/messages` — protegido pelo Match.
- `POST /api/chat/conversations/:id/messages` — body `{ "text": "Olá", "kind": "text" }`.

Um terceiro usuário não pode consultar ou enviar mensagens: a API verifica os participantes da conversa.

### Notificações

- `GET /api/notifications`
- `PUT /api/notifications/:id/read`

### Inteligência Artificial

- `POST /api/ai/analyze` — protegido; body:

```json
{
  "task": "summarize_pitch",
  "text": "Descrição ou conteúdo extraído do Pitch Deck"
}
```

Tarefas válidas: `summarize_pitch`, `extract_pitch`, `recommend`. Sem chave, retorna `503` explicitamente. Nenhuma resposta fictícia é criada. A integração usa a API Gemini `generateContent`, configurada pelas variáveis de ambiente.

## Segurança

- Senhas com bcrypt.
- JWT com expiração.
- Zod para validação de entrada.
- Helmet e CORS configurável.
- Rate limiting global.
- Limite de JSON e mensagens.
- Chat restrito aos participantes do Match.
- Contatos privados não são incluídos em perfil público.
- `JWT_SECRET` deve ser secreto e exclusivo em produção.

## Integração com o frontend

O frontend atual usa `localStorage` em `lib/mock-auth.ts`, `lib/mock-store.ts` e `lib/mock-data.ts`. Para conectar cada tela à API:

1. Armazene o token da resposta de login/cadastro em um cookie seguro ou storage controlado.
2. Inclua `Authorization: Bearer <token>` em todas as chamadas protegidas.
3. Troque `startMockSession` por `POST /api/auth/register` ou `/login`.
4. Substitua onboarding mockado por `PUT /api/profiles/startup` ou `/investor`.
5. Substitua o Deal Flow por `GET /api/search` e as ações por `POST /api/matches/interactions`.
6. Substitua o Match local por `GET /api/matches` e o chat por `/api/chat/conversations` e `/messages`.
7. Substitua arrays estáticos de mensagens por `GET /api/chat/conversations/:id/messages`.

Não altere o design existente para realizar esta integração.

## Testes

```bash
npm test
```

Os testes usam MongoDB em memória. Cobrem cadastro, login, credenciais inválidas e proteção por token.

## Comandos

```bash
npm run dev
npm run build
npm start
npm test
```

Para gerar produção, execute `npm run build` e `npm start` com `NODE_ENV=production` e MongoDB acessível.

## Solução de problemas

- **ECONNREFUSED MongoDB**: confirme o serviço MongoDB e `MONGODB_URI`.
- **CORS bloqueado**: ajuste `CORS_ORIGIN` com a URL exata do frontend.
- **Token inválido**: verifique `JWT_SECRET` entre requisições e use o header Bearer.
- **IA indisponível**: configure `GEMINI_API_KEY`; `503` significa que não há chave, não uma resposta fictícia.
- **MongoDB Memory Server falha no download**: use cache local ou internet disponível na máquina de teste.
