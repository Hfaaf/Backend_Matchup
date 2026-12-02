# Relatório de Implementação — Backend Match Up

## Levantamento do frontend

| Funcionalidade | Tela | Comportamento | Entrada | Saída | Endpoint |
|---|---|---|---|---|---|
| Cadastro | `/register` | Criar conta | E-mail, senha | Token e usuário | `POST /api/auth/register` |
| Login | `/login` | Autenticar | E-mail, senha | Token e usuário | `POST /api/auth/login` |
| Escolha de papel | `/onboarding` | Definir startup ou investidor | Papel | Usuário atualizado | `PUT /api/auth/role` |
| Onboarding startup | `/onboarding/startup` | Criar perfil institucional | Dados das etapas | Perfil startup | `PUT /api/profiles/startup` |
| Onboarding investidor | `/onboarding/investidor` | Criar perfil institucional | Dados das etapas | Perfil investidor | `PUT /api/profiles/investor` |
| Deal Flow | `/home/*` | Listar perfis compatíveis | Busca, estágio, página | Lista paginada | `GET /api/search` |
| Interesse/favorito/passar | Deal Flow | Registrar interação | Usuário alvo e ação | Estado de interação/Match | `POST /api/matches/interactions` |
| Detalhes | `/home/*/detalhes` | Consultar perfil | ID | Perfil completo autorizado | `GET /api/profiles/startups/:id` ou `investors/:id` |
| Matches | `/home/*/match` | Consultar matches | Nenhuma | Lista de matches | `GET /api/matches` |
| Chat | `/home/mensagens` | Consultar/enviar mensagens | ID da conversa, texto | Mensagens | `GET/POST /api/chat/conversations/:id/messages` |
| Notificações | Navbar/sidebar | Informar eventos | Nenhuma | Lista e marcação de leitura | `GET/PUT /api/notifications` |
| Análise com IA | Integrável ao Data Room | Resumir, extrair e recomendar | Texto e tarefa | Resultado JSON | `POST /api/ai/analyze` |

## Funcionalidades implementadas

- Cadastro, login, logout e sessão JWT.
- Recuperação e redefinição de senha com token temporário.
- Perfis de startup e investidor com atualização e regras por papel.
- Pesquisa textual, estágio, paginação e publicação de startups.
- Interações de interesse, favorito e rejeição.
- Match somente por interesse mútuo, com índice único.
- Conversas e mensagens protegidas pelos participantes do Match.
- Notificações persistidas.
- Integração externa opcional de IA compatível com OpenAI API.
- Helmet, CORS, rate limiting, validação Zod e tratamento padronizado de erros.

## Modelos

`User`, `Startup`, `Investor`, `Interaction`, `Match`, `Conversation`, `Message` e `Notification`.

## Integrações externas

- MongoDB obrigatório.
- Provedor Gemini opcional configurado por `GEMINI_API_KEY` e outras variáveis; sem chave o endpoint retorna `503` sem dados simulados.
- E-mail não é enviado por uma integração externa nesta versão: o token de recuperação é gerado e persistido, mas o delivery por e-mail deve ser conectado a um provedor SMTP antes da produção.

## Testes

Executado: `npm test`.

Resultado: 1 arquivo de teste, 3 testes aprovados.

Cobertura atual: cadastro, login válido, credenciais inválidas e proteção de rota sem token.

Validação adicional: `npm run build` passou sem erros.

## Limitações

- O frontend ainda utiliza `localStorage` e dados mockados; a integração HTTP deve ser aplicada às páginas do frontend conforme o README.
- O envio real de e-mail para recuperação de senha não está implementado.
- Não há upload físico de arquivos para Data Room; o modelo aceita referências externas.
- Os testes podem ser ampliados para perfil, Match, privacidade e chat.
