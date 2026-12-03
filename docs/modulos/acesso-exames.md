# Login e permissões do sistema de exames

A conta entra por e-mail e senha. O servidor obtém o nome e o papel em `perfis` e o vínculo em `pacientes.user_id`. O usuário comum precisa de um paciente ativo e o administrador precisa estar sem vínculo com paciente.

O navegador guarda o JWT em memória e recebe um refresh token por cookie `HttpOnly` restrito a `/api/auth`. O banco guarda apenas o hash do refresh token. Ao renovar, o servidor substitui o hash da mesma sessão. O JWT identifica a conta e a sessão. A cada chamada protegida, a API consulta a sessão ativa e as permissões atuais. O logout revoga a sessão, invalida os JWTs associados e limpa o cookie. A troca de senha é obrigatória no primeiro acesso e revoga as demais sessões da conta.

| Rota | Acesso |
|---|---|
| `POST /api/auth/login` | E-mail e senha |
| `POST /api/auth/refresh` | Cookie da sessão |
| `POST /api/auth/logout` | Revoga a sessão pelo JWT válido ou pelo cookie |
| `GET /api/auth/me` | JWT válido e sessão ativa |
| `PATCH /api/auth/senha` | JWT válido, sessão ativa e senha atual |
| `GET /api/admin/status` | Administrador com senha definitiva |

O React protege `/` e as rotas de Administração, incluindo os [cadastros de pacientes e tipos de exames](exames-e-pacientes.md#cadastros-administrativos). O menu mostra Administração apenas ao administrador e direciona quem tem senha temporária para `/trocar-senha`.

Localmente, o Express permite requisições com cookie da origem configurada em `FRONTEND_URL`. Em produção, o navegador usa `/api` na mesma origem HTTPS e o cookie de renovação tem `Secure` e `SameSite=Lax`. [Configuração local da API](../../README.md#backend)

## Teste local

1. Mantenha o MySQL em execução e aplique a 005 seguida da 006 em `exames_pacientes_portfolio`. A 006 prepara as contas fictícias usadas neste teste. [Guia do banco](../../database/README.md#aplicar-localmente-o-banco-de-exames)
2. Em `backend/.env`, use `DB_NAME=exames_pacientes_portfolio` e preencha as credenciais da conta MySQL própria da API. Se ainda não houver um segredo JWT, gere um para a instalação local. [Configuração do backend](../../README.md#backend)
3. Em um terminal na raiz, execute `cd backend`, `npm.cmd ci` e `npm.cmd run dev`. Em outro terminal na raiz, execute `cd frontend`, `npm.cmd ci` e `npm.cmd run dev`. Abra `http://localhost:5173`.
4. Entre com `admin@exames.test`, depois teste separadamente `ana@exames.test` e `bruno@exames.test`. A senha inicial fictícia da carga 006 é `Trocar@123`. Cada conta exige a troca na primeira entrada. A carga original usa essa senha só para o primeiro acesso. Guarde localmente as novas senhas escolhidas.
5. Recarregue a página e confira se a sessão foi mantida. O administrador deve ver Administração e a confirmação de acesso. Ana e Bruno não devem ver o item e devem voltar ao início ao digitar `http://localhost:5173/admin`. Depois de sair, acessar essa página deve abrir o login.
6. Para testar o bloqueio diretamente, com a senha temporária já trocada, abra **Rede** nas ferramentas de desenvolvedor e recarregue a página. Na resposta de `/api/auth/refresh`, copie `data.token` e substitua o marcador no comando abaixo, em um PowerShell local. O resultado esperado é **403** para Ana e Bruno, **200** para o administrador e **401** sem token ou usando um JWT da sessão depois de sair.

   ~~~powershell
   curl.exe -i -H "Authorization: Bearer <JWT-da-conta>" http://localhost:3000/api/admin/status
   ~~~
