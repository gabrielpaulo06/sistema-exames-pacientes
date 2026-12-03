-- =============================================================================
-- Migração:      005_banco_exames_pacientes
-- Título:        Cria as tabelas e relacionamentos no banco do portfólio
-- Etapa / ref.:  Portfólio · Etapa 02 / R-027
-- Proposta em:   2026-12-03
-- Status:        Proposta
-- Execução:      Pendente no banco local do portfólio.
-- Motivo:        Persistir pacientes, exames e anexos com contas e perfis próprios.
-- Reversão:      Sem reversão automática. O DDL pode persistir em caso de falha.
-- =============================================================================

-- Pré-requisito: o banco exames_pacientes_portfolio já existe e está vazio.

CREATE TABLE exames_pacientes_portfolio.usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(100) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    trocar_senha BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acesso DATETIME NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_usuarios_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE exames_pacientes_portfolio.perfis (
    id_perfil INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    nome VARCHAR(120) NOT NULL,
    perfil ENUM('admin', 'usuario') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_perfis_user_id UNIQUE (user_id),
    CONSTRAINT fk_perfis_usuario FOREIGN KEY (user_id) REFERENCES exames_pacientes_portfolio.usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE exames_pacientes_portfolio.pacientes (
    id_paciente INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    nome VARCHAR(120) NOT NULL,
    data_nascimento DATE NOT NULL,
    telefone VARCHAR(20) NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_pacientes_user_id UNIQUE (user_id),
    -- O vínculo identifica a conta e exige que ela já tenha perfil.
    CONSTRAINT fk_pacientes_perfil FOREIGN KEY (user_id) REFERENCES exames_pacientes_portfolio.perfis(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE exames_pacientes_portfolio.tipos_exames (
    id_tipo_exame INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_tipos_exames_nome UNIQUE (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE exames_pacientes_portfolio.sessoes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    user_agent VARCHAR(255) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira_em DATETIME NOT NULL,
    revogado_em DATETIME NULL,
    CONSTRAINT uk_sessoes_token_hash UNIQUE (token_hash),
    INDEX idx_sessoes_usuario_id (usuario_id),
    CONSTRAINT fk_sessoes_usuario FOREIGN KEY (usuario_id) REFERENCES exames_pacientes_portfolio.usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE exames_pacientes_portfolio.exames (
    id_exame INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT UNSIGNED NOT NULL,
    id_tipo_exame INT UNSIGNED NOT NULL,
    data_realizacao DATE NULL,
    resultado_resumo TEXT NULL,
    status ENUM('agendado', 'realizado', 'cancelado') NOT NULL DEFAULT 'agendado',
    data_agendamento DATE NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_exames_paciente_data (id_paciente, data_realizacao),
    INDEX idx_exames_id_tipo_exame (id_tipo_exame),
    CONSTRAINT fk_exames_paciente FOREIGN KEY (id_paciente) REFERENCES exames_pacientes_portfolio.pacientes(id_paciente),
    CONSTRAINT fk_exames_tipo_exame FOREIGN KEY (id_tipo_exame) REFERENCES exames_pacientes_portfolio.tipos_exames(id_tipo_exame),
    CONSTRAINT ck_exames_realizacao CHECK (
        (status = 'realizado' AND data_realizacao IS NOT NULL) OR
        (status <> 'realizado' AND data_realizacao IS NULL AND resultado_resumo IS NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Guardar o PDF junto com o exame simplifica a persistência e a exclusão dos anexos.
CREATE TABLE exames_pacientes_portfolio.anexos_exames (
    id_anexo_exame INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_exame INT UNSIGNED NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    url VARCHAR(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    conteudo MEDIUMBLOB NOT NULL,
    CONSTRAINT uk_anexos_exames_url UNIQUE (url),
    INDEX idx_anexos_exames_id_exame (id_exame),
    CONSTRAINT fk_anexos_exames_exame FOREIGN KEY (id_exame) REFERENCES exames_pacientes_portfolio.exames(id_exame) ON DELETE CASCADE,
    CONSTRAINT ck_anexos_exames_url CHECK (url LIKE '/api/anexos/%/download'),
    CONSTRAINT ck_anexos_exames_tamanho CHECK (OCTET_LENGTH(conteudo) BETWEEN 1 AND 5242880)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
