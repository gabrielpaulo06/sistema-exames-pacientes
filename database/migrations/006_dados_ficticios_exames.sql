-- =============================================================================
-- Migração:      006_dados_ficticios_exames
-- Título:        Carrega dados fictícios para testes locais
-- Etapa / ref.:  Portfólio · Etapa 02 / R-027
-- Proposta em:   2026-12-03
-- Status:        Proposta
-- Execução:      Pendente no banco local do portfólio.
-- Motivo:        Validar os fluxos com um administrador e dois pacientes distintos.
-- Reversão:      Sem reversão automática, pois os registros podem passar a ter dados vinculados.
-- =============================================================================

-- Carga opcional para testes no portfólio. Execute uma vez após a migração 005.
START TRANSACTION;

-- Hash bcrypt da senha temporária fictícia Trocar@123, da referência didática.
SET @senha_teste_hash = '$2a$10$HL3Trqy86veuZdAAaRbikOnDAX2b41.YzFUnAFPiRxXq3TZrvF5T.';

INSERT INTO exames_pacientes_portfolio.usuarios (email, senha_hash) VALUES ('admin@exames.test', @senha_teste_hash);
SET @usuario_admin_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.usuarios (email, senha_hash) VALUES ('ana@exames.test', @senha_teste_hash);
SET @usuario_ana_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.usuarios (email, senha_hash) VALUES ('bruno@exames.test', @senha_teste_hash);
SET @usuario_bruno_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.perfis (user_id, nome, perfil) VALUES
    (@usuario_admin_id, 'Administrador de teste', 'admin'),
    (@usuario_ana_id, 'Ana Teste', 'usuario'),
    (@usuario_bruno_id, 'Bruno Teste', 'usuario');

INSERT INTO exames_pacientes_portfolio.pacientes (user_id, nome, data_nascimento, telefone)
VALUES (@usuario_ana_id, 'Ana Teste', '1994-05-12', '(00) 90000-0001');
SET @paciente_ana_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.pacientes (user_id, nome, data_nascimento, telefone)
VALUES (@usuario_bruno_id, 'Bruno Teste', '1989-08-23', '(00) 90000-0002');
SET @paciente_bruno_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.tipos_exames (nome, descricao)
VALUES ('Hemograma', 'Exame laboratorial de contagem de células do sangue.');
SET @hemograma_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.tipos_exames (nome, descricao)
VALUES ('Radiografia', 'Exame de imagem por raios X.');
SET @radiografia_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.exames (id_paciente, id_tipo_exame, data_realizacao, resultado_resumo, status)
VALUES (@paciente_ana_id, @hemograma_id, CURRENT_DATE - INTERVAL 7 DAY,
        'Resultado fictício de hemograma disponível no anexo de teste.', 'realizado');
SET @exame_ana_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.exames (id_paciente, id_tipo_exame, data_realizacao, resultado_resumo, status)
VALUES (@paciente_bruno_id, @radiografia_id, CURRENT_DATE - INTERVAL 3 DAY,
        'Resultado fictício de radiografia disponível no anexo de teste.', 'realizado');
SET @exame_bruno_id = LAST_INSERT_ID();

INSERT INTO exames_pacientes_portfolio.exames (id_paciente, id_tipo_exame, data_agendamento, status)
VALUES (@paciente_ana_id, @radiografia_id, CURRENT_DATE + INTERVAL 7 DAY, 'agendado');

-- Cada PDF identifica o exame fictício ao qual pertence.
SET @pdf_ana = UNHEX(CONCAT(
    '255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e',
    '0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f75',
    '6e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e742032203020',
    '52202f4d65646961426f78205b30203020353935203834325d202f5265736f7572636573203c3c202f466f6e74203c3c202f',
    '4631203520302052203e3e203e3e202f436f6e74656e7473203420302052203e3e0a656e646f626a0a342030206f626a0a3c',
    '3c202f4c656e677468203734203e3e0a73747265616d0a4254202f4631203138205466203530203738302054642028416e61',
    '205465737465202d2048656d6f6772616d61202d20646f63756d656e746f20666963746963696f2920546a2045540a656e64',
    '73747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f547970',
    '6531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a30303030303030',
    '3030302036353533352066200a30303030303030303039203030303030206e200a3030303030303030353820303030303020',
    '6e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030',
    '333634203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a737461',
    '7274787265660a3433340a2525454f460a'
));

SET @pdf_bruno = UNHEX(CONCAT(
    '255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e',
    '0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f75',
    '6e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e742032203020',
    '52202f4d65646961426f78205b30203020353935203834325d202f5265736f7572636573203c3c202f466f6e74203c3c202f',
    '4631203520302052203e3e203e3e202f436f6e74656e7473203420302052203e3e0a656e646f626a0a342030206f626a0a3c',
    '3c202f4c656e677468203738203e3e0a73747265616d0a4254202f4631203138205466203530203738302054642028427275',
    '6e6f205465737465202d20526164696f677261666961202d20646f63756d656e746f20666963746963696f2920546a204554',
    '0a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f5375627479706520',
    '2f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030',
    '303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030',
    '303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a303030',
    '30303030333638203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e',
    '0a7374617274787265660a3433380a2525454f460a'
));

INSERT INTO exames_pacientes_portfolio.anexos_exames (id_exame, nome_arquivo, url, conteudo) VALUES
    (@exame_ana_id, 'anexo-teste-ana.pdf', '/api/anexos/ef60ad81-db35-4c78-bffc-e0344a092c41/download', @pdf_ana),
    (@exame_bruno_id, 'anexo-teste-bruno.pdf', '/api/anexos/0857af6f-28cf-48b6-b258-49c7afcb5722/download', @pdf_bruno);

COMMIT;
