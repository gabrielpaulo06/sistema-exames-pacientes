# API de Exames e Pacientes

API REST em Node.js e Express com MySQL. Configure `DB_NAME=exames_pacientes_portfolio` e as credenciais da conta MySQL do portfólio no `.env`. A migração 005 prepara as tabelas e a 006 carrega os dados fictícios de teste. [Instalação do backend](../README.md#backend) · [Guia do banco](../database/README.md)

Localmente, a API atende em `http://localhost:3000/api` e aceita a origem do Vite em `http://localhost:5173`. Em produção, o Express serve `frontend/dist` na mesma origem da API. A imagem Docker compila o frontend com `VITE_API_URL=/api` e inicia o servidor na porta `PORT`.

## Estrutura

```text
src/
  app.js                Express, middlewares, rotas e tratamento de erros
  server.js             Verifica a conexão e inicia o servidor
  config/               Variáveis de ambiente e pool MySQL
  shared/               Autenticação, validação, respostas e erros
  modules/auth/         Login, renovação, logout e troca de senha
  modules/cadastros-exames/  Pacientes e tipos de exames
  modules/exames/       Gerenciamento e consulta individual
  modules/anexos/       Envio, listagem, download e exclusão de PDF
```

## Rotas

| Caminho | Acesso e finalidade |
|---|---|
| `GET /api/health` | Verificação pública de disponibilidade |
| `/api/auth` | Login, sessão, logout, consulta do perfil e troca de senha |
| `/api/admin` | Administração de pacientes, tipos de exames, exames e anexos |
| `/api/meus-exames` | Consulta de exames e anexos do paciente autenticado |
| `GET /api/anexos/:uuid/download` | Download autenticado para administrador ou titular do exame |

Respostas JSON de sucesso usam `{ data, message? }`, e falhas usam `{ error: { message, code?, details? } }`. O envio de PDF usa um corpo binário de até 5 MB, e o download devolve o arquivo binário. Consulte os contratos nos guias de [acesso](../docs/modulos/acesso-exames.md) e [exames](../docs/modulos/exames-e-pacientes.md).
