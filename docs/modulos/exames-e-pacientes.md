# Exames e pacientes

O administrador gerencia pacientes, tipos de exames, exames e anexos. A conta comum consulta os exames e anexos do paciente ao qual está vinculada.

| Tabela | Dados e vínculos |
|---|---|
| `perfis` | `id_perfil`, `user_id` único, nome de exibição, papel `admin` ou `usuario` e `created_at`. |
| `pacientes` | `id_paciente`, `user_id` único quando preenchido, nome do cadastro, data de nascimento, telefone opcional e situação ativa ou inativa. |
| `tipos_exames` | `id_tipo_exame`, nome único, descrição opcional e situação ativa ou inativa. |
| `usuarios` | Conta com e-mail único, hash bcrypt e dados de autenticação. O nome de exibição e o papel ficam em `perfis`. |
| `sessoes` | Sessões por conta, com hash do token de renovação, expiração e revogação. |
| `exames` | `id_exame`, `id_paciente`, `id_tipo_exame`, `data_realizacao`, `resultado_resumo` e status `agendado`, `realizado` ou `cancelado`. A data de agendamento fica em `data_agendamento`. |
| `anexos_exames` | `id_anexo_exame`, `id_exame`, `nome_arquivo`, `url` única, `data_cadastro` e os bytes do PDF, limitados a 5 MiB por arquivo. |

As chaves estrangeiras preservam os exames quando um paciente ou tipo ainda está em uso. A exclusão de um exame remove seus anexos, e a exclusão de uma conta remove suas sessões.

O banco permite cadastrar um paciente antes de criar sua conta. Quando preenchido, `pacientes.user_id` referencia o `user_id` único de `perfis`, que por sua vez referencia `usuarios.id`. O nome em `perfis` é de exibição e o nome em `pacientes` pertence ao cadastro do paciente. Os campos podem ser preenchidos com o mesmo valor, mas têm finalidades próprias.

O [login do sistema de exames](acesso-exames.md) exige perfil e recusa usuários comuns sem paciente ativo vinculado. A futura criação de contas deverá gravar conta, perfil e vínculo do usuário comum na mesma transação. As consultas de lista, detalhe e download usarão o vínculo da conta autenticada.

O campo `url` segue o formato `/api/anexos/<uuid>/download`. Ele aponta para uma rota relativa da API, enquanto o PDF fica no MySQL. O cliente solicita o arquivo com seu token de acesso, e o servidor verifica se a conta é administradora ou se o exame pertence ao paciente da sessão.

A [migração 005](../../database/migrations/005_banco_exames_pacientes.sql) cria o esquema.
A [migração 006](../../database/migrations/006_dados_ficticios_exames.sql) inclui três contas, dois pacientes, dois tipos, três exames e dois anexos fictícios para uso local.

## Cadastros administrativos

Pacientes e tipos de exames usam o campo `ativo` para desativação e reativação. Isso preserva os vínculos com os exames. Um novo paciente fica sem conta vinculada até o provisionamento da conta. O formulário edita os dados do paciente e preserva o vínculo existente. Quando um paciente vinculado está inativo, a API recusa o acesso da conta associada.

As rotas abaixo exigem um administrador com senha definitiva. Use `/api/admin/pacientes` ou `/api/admin/tipos-exames` como caminho base.

| Operação | Caminho | Dados |
|---|---|---|
| `GET` | Caminho base | Lista com filtros opcionais `busca` por nome e `ativo=1` ou `ativo=0`. |
| `GET` | Caminho base seguido de `/:id` | Retorna um registro, inclusive inativo. |
| `POST` | Caminho base | Paciente com `nome`, `data_nascimento` e `telefone` opcional. Tipo com `nome` e `descricao` opcional. O cadastro nasce ativo por padrão. |
| `PATCH` | Caminho base seguido de `/:id` | Atualiza os campos enviados. Use `{ "ativo": false }` para desativar ou `{ "ativo": true }` para reativar. |

A API trabalha com datas de nascimento em `AAAA-MM-DD`. A interface mostra a data sem aplicar conversão de fuso horário.

### Teste no navegador

1. Com o MySQL em execução, rode `npm.cmd run dev` em `backend` e em `frontend`, cada um em seu terminal. Use o mesmo `backend/.env` da Etapa 2. Abra `http://localhost:5173` e entre como administrador.
2. Em **Administração → Pacientes**, confira que Ana e Bruno continuam na lista. Cadastre um paciente fictício novo, abra **Editar**, altere o telefone e salve. Desative apenas esse novo registro, filtre por **Inativos** e reative-o.
3. Em **Administração → Tipos de exames**, cadastre um tipo fictício com nome novo e descrição. Edite a descrição, desative o tipo e confirme que ele aparece no filtro **Inativos**. Reative o tipo e confirme que ele aparece em **Ativos**.
4. Reduza a janela para cerca de 360 px e confira a lista em cartões e os formulários. Entre como Ana e tente abrir `/admin/pacientes` e `/admin/tipos-exames` diretamente. As duas páginas devem redirecionar para o início. Chamadas diretas para os endpoints administrativos com o JWT dela devem receber `403`.

## Exames e consulta individual

| Perfil | Rota da API | Operações |
|---|---|---|
| Administrador | `/api/admin/exames` | Listar e criar exames |
| Administrador | `/api/admin/exames/:id` | Consultar, atualizar parcialmente e excluir |
| Usuário comum | `/api/meus-exames` | Listar os exames do paciente da sessão |
| Usuário comum | `/api/meus-exames/:id` | Consultar o próprio exame e o resumo do resultado |

Todo exame referencia um paciente e um tipo. Os novos vínculos usam cadastros ativos. Um exame antigo pode manter um vínculo desativado. As datas usam o formato `AAAA-MM-DD`. A data de realização é obrigatória quando o status é `realizado`. Exames `agendados` e `cancelados` ficam sem data de realização e sem resumo. A exclusão é definitiva e a chave estrangeira da migração 005 remove também os anexos já associados ao exame.

A consulta individual usa o paciente identificado pela sessão, tanto na lista filtrada quanto na busca pelo ID. Um exame alheio e um ID inexistente recebem a mesma resposta 404. As rotas administrativas retornam 403 para contas comuns. As duas listas aceitam os filtros opcionais `busca` e `status`.

### Conferência local da Etapa 4

1. Use o ambiente da Etapa 3 e entre com `admin@exames.test`. Abra **Administração → Exames**. Cadastre um exame descartável para um paciente de teste e confira a listagem. Abra **Ver detalhes** e anote o ID em `?exame=` no endereço.
2. Edite apenas esse exame. Altere o status para **Realizado**, preencha a data de realização e um resumo fictício. Salve, recarregue e confira o detalhe. Exclua o registro descartável pelo ID anotado e confirme que ele sai da lista.
3. Saia e entre com `ana@exames.test`. Em **Meus Exames**, a carga 006 contém o hemograma realizado e a radiografia agendada de Ana. Saia e repita com `bruno@exames.test`, cuja carga contém uma radiografia realizada. Use a senha atual de cada conta e conclua a troca obrigatória se o sistema pedir.
4. Copie o endereço de detalhe de um exame da Ana. Com a sessão de Bruno, abra esse endereço. A página deve informar que o exame não foi encontrado. Com Bruno, abra também `/admin/exames` e confira o redirecionamento para o início.

## Anexos PDF

Cada exame pode ter vários anexos. As listas devolvem apenas os metadados. O administrador envia um arquivo por requisição, e a API valida extensão `.pdf`, cabeçalho `Content-Type: application/pdf`, assinatura PDF no início do arquivo e tamanho de até 5 MB (5.242.880 bytes). O corpo binário evita codificar o arquivo em JSON. O download também entrega os bytes originais, com cabeçalhos de anexo e cache desativado. A confirmação de exclusão identifica o arquivo selecionado.

| Perfil | Método e rota | Operação |
|---|---|---|
| Administrador | `GET /api/admin/exames/:id/anexos` | Listar anexos |
| Administrador | `POST /api/admin/exames/:id/anexos` | Anexar corpo PDF com o nome codificado no cabeçalho `X-Nome-Arquivo` |
| Administrador | `DELETE /api/admin/exames/:id/anexos/:anexo` | Excluir um anexo do exame |
| Usuário comum | `GET /api/meus-exames/:id/anexos` | Listar anexos do próprio exame |
| Administrador ou titular | `GET /api/anexos/:uuid/download` | Baixar o PDF associado |

A API devolve 401 sem sessão, 403 para um usuário comum nas rotas administrativas e 404 para um exame ou anexo fora do alcance do paciente. Arquivos acima do limite recebem 413, formato incompatível recebe 415 e nome inválido ou arquivo vazio recebe 400.

### Conferência local da Etapa 5

1. No ambiente da Etapa 4, entre como administrador, abra **Administração → Exames** e selecione **Ver detalhes**. Confira os PDFs fictícios já vinculados. Use **Anexar PDF** duas vezes com arquivos de teste e confirme que ambos ficam disponíveis na lista.
2. Baixe um PDF de teste, abra-o no leitor local e confira o conteúdo. Clique em **Excluir** ao lado desse anexo, cancele e confirme que ele continua na lista. Repita e confirme a exclusão do arquivo de teste. Preserve os PDFs da carga 006.
3. Tente selecionar um arquivo com extensão diferente e um PDF acima de 5 MB. Confira a mensagem de validação.
4. Entre como Ana e depois como Bruno. Em **Meus Exames**, abra o exame realizado de cada conta e baixe o PDF correspondente. Em **Rede** nas ferramentas do navegador, copie o caminho da requisição de download de Ana. Usando o token Bearer de Bruno, repita a requisição e confirme o retorno 404.
5. Repita a navegação em largura móvel, especialmente a abertura do menu, a lista em cartões e os botões na seção **Anexos PDF**.
