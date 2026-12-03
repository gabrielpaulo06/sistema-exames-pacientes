# Banco de dados — migrações

A cópia de portfólio usa o banco MySQL local `exames_pacientes_portfolio`. As migrações abaixo qualificam todas as tabelas com esse nome. O autor aplica as migrações manualmente e confirma a execução antes de atualizar os registros.

## Índice

| Nº | Arquivo | Conteúdo | Status no portfólio |
|---|---|---|---|
| 005 | [005_banco_exames_pacientes.sql](migrations/005_banco_exames_pacientes.sql) | Sete tabelas, índices, chaves estrangeiras e restrições | Proposta, aguardando execução |
| 006 | [006_dados_ficticios_exames.sql](migrations/006_dados_ficticios_exames.sql) | Contas, pacientes, tipos, exames e PDFs fictícios para testes locais | Proposta, aguardando execução |

## Aplicar localmente o banco de exames

1. Com o MySQL **8.0.16 ou superior** em execução, abra no Workbench a conexão local e confirme que `exames_pacientes_portfolio` existe e está vazio. Para preparar as tabelas e os dados, use uma conta de administração local ou uma conta com `CREATE`, `REFERENCES` e `INSERT` nas tabelas do portfólio. [Restrições CHECK no MySQL](https://dev.mysql.com/doc/refman/8.0/en/create-table-check-constraints.html) · [Privilégios do MySQL](https://dev.mysql.com/doc/refman/8.0/en/grant.html)
2. Abra **005_banco_exames_pacientes.sql** da cópia de portfólio e execute o arquivo inteiro com a opção de parar no primeiro erro. Atualize a lista de esquemas e confira as sete tabelas em `exames_pacientes_portfolio`. Se houver falha, confira quais tabelas foram criadas antes de tentar de novo. O MySQL pode confirmar o DDL mesmo se um comando posterior falhar.
3. Depois que a 005 terminar com sucesso, execute **006_dados_ficticios_exames.sql** por inteiro, uma vez, com a opção de parar no primeiro erro. A carga usa uma transação e fornece as contas para o teste de login. Se houver erro antes do `COMMIT`, faça `ROLLBACK` na mesma conexão antes de corrigir e tentar novamente.
4. Confira os vínculos com a consulta abaixo. O administrador fica sem paciente, Ana tem dois exames e um anexo, e Bruno tem um exame e um anexo.

~~~sql
SELECT pf.nome AS conta, pf.perfil, p.nome AS paciente,
       COUNT(DISTINCT e.id_exame) AS exames,
       COUNT(a.id_anexo_exame) AS anexos
FROM exames_pacientes_portfolio.usuarios AS u
JOIN exames_pacientes_portfolio.perfis AS pf ON pf.user_id = u.id
LEFT JOIN exames_pacientes_portfolio.pacientes AS p ON p.user_id = u.id
LEFT JOIN exames_pacientes_portfolio.exames AS e ON e.id_paciente = p.id_paciente
LEFT JOIN exames_pacientes_portfolio.anexos_exames AS a ON a.id_exame = e.id_exame
GROUP BY u.id, pf.nome, pf.perfil, p.nome
ORDER BY u.id;
~~~

O campo `anexos_exames.url` guarda o caminho relativo do download autenticado, e o PDF fica em `conteudo`. [Roteiro de anexos](../docs/modulos/exames-e-pacientes.md#conferência-local-da-etapa-5)

## Conta MySQL da API

Use uma conta própria do portfólio com acesso restrito às tabelas abaixo. Se for preciso criá-la, use **Users and Privileges** no Workbench e defina uma senha local. Depois da 005, um administrador pode aplicar os grants abaixo, ajustando o usuário e o host para a conta criada. O escopo por tabela mantém o nome do banco literal na concessão. [Sintaxe de GRANT](https://dev.mysql.com/doc/refman/8.0/en/grant.html)

~~~sql
GRANT SELECT, UPDATE ON exames_pacientes_portfolio.usuarios TO 'usuario_da_api'@'localhost';
GRANT SELECT ON exames_pacientes_portfolio.perfis TO 'usuario_da_api'@'localhost';
GRANT SELECT, INSERT, UPDATE ON exames_pacientes_portfolio.pacientes TO 'usuario_da_api'@'localhost';
GRANT SELECT, INSERT, UPDATE ON exames_pacientes_portfolio.tipos_exames TO 'usuario_da_api'@'localhost';
GRANT SELECT, INSERT, UPDATE ON exames_pacientes_portfolio.sessoes TO 'usuario_da_api'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON exames_pacientes_portfolio.exames TO 'usuario_da_api'@'localhost';
GRANT SELECT, INSERT, DELETE ON exames_pacientes_portfolio.anexos_exames TO 'usuario_da_api'@'localhost';
~~~

Use `DB_NAME=exames_pacientes_portfolio` no `backend/.env` e preencha `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASSWORD` com a configuração local da conta da API. [Instalação do backend](../README.md#backend) · [Teste de login](../docs/modulos/acesso-exames.md#teste-local)
