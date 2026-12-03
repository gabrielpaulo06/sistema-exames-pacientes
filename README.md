# Sistema de Acompanhamento de Exames e Pacientes

Projeto acadêmico desenvolvido como atividade avaliativa individual da disciplina de Desenvolvimento Front-end do curso de Sistemas de Informação da Universidade Vale do Rio Doce (UNIVALE), em 2026.

A aplicação web full stack permite que administradores gerenciem pacientes e exames e que pacientes consultem seus próprios resultados e anexos em PDF. Esta versão foi adaptada para execução local e integra meu portfólio profissional.

## Funcionalidades

- Login, renovação de sessão, logout e troca obrigatória de senha no primeiro acesso com conta temporária.
- Cadastro, edição, busca, desativação e reativação de pacientes e tipos de exames.
- Cadastro, edição e exclusão de exames, com controle de agendamento, status e resultados.
- Envio, download autenticado e exclusão de anexos PDF (até 5 MB por arquivo).
- Consulta individual de exames e resultados pelo paciente.
- Interface responsiva com temas claro e escuro.

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router e TanStack Query |
| Backend | Node.js, Express, Zod, JWT e bcrypt |
| Banco de dados | MySQL e mysql2 |
| Versionamento | Git e GitHub |

## Demonstração

As capturas abaixo utilizam exclusivamente dados fictícios.

### Autenticação — Tema escuro

![Tela de login em tema escuro](docs/images/login.webp)

### Administração — Tema claro

![Gerenciamento de pacientes](docs/images/pacientes.webp)

![Gerenciamento de tipos de exames](docs/images/tipos-exames.webp)

![Gerenciamento de exames](docs/images/exames.webp)

![Detalhes de um exame e gerenciamento de anexos pelo administrador](docs/images/exame-admin.webp)

### Área do paciente — Tema claro

![Detalhes do exame e download do PDF pelo paciente](docs/images/exame-paciente.webp)

## Arquitetura e organização

O frontend consome uma API REST. O backend separa rotas, controladores, serviços e repositórios por módulo, com validação de entradas e verificação de sessão e permissões na API. O banco relacional armazena usuários, perfis, sessões, pacientes, tipos de exames, exames e anexos.

```text
backend/    API REST, autenticação e regras de negócio
frontend/   Interface React e componentes reutilizáveis
database/   Scripts SQL e guia de configuração do MySQL
docs/       Documentação técnica e capturas de tela
```

## Como executar localmente

### Pré-requisitos

- Node.js 24 e npm.
- MySQL 8.0.16 ou superior em execução.
- MySQL Workbench (opcional).

### Banco de dados

Crie um banco vazio para esta versão:

```sql
CREATE DATABASE exames_pacientes_portfolio
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Execute os seguintes scripts, nesta ordem, em uma instalação nova:

1. [005 — Criação das tabelas](database/migrations/005_banco_exames_pacientes.sql).
2. [006 — Carga de dados fictícios](database/migrations/006_dados_ficticios_exames.sql), para testar com as contas de demonstração. Execute uma única vez.

Consulte o [guia do banco de dados](database/README.md) para configurar uma conta MySQL com acesso restrito ao banco do portfólio.

### Backend

Em um terminal PowerShell na raiz do projeto:

```powershell
cd backend
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Edite o arquivo `backend/.env` local. Preencha `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASSWORD` conforme sua instalação. Use `DB_NAME=exames_pacientes_portfolio` e coloque o segredo gerado no campo `JWT_SECRET`. Para execução local, mantenha `NODE_ENV=development`, `PORT=3000`, `TRUST_PROXY=0` e `FRONTEND_URL=http://localhost:5173`.

```powershell
npm.cmd run dev
```

API: http://localhost:3000/api — verificação: http://localhost:3000/api/health.

### Frontend

Em outro terminal PowerShell, na raiz do projeto:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Acesse http://localhost:5173. O frontend utiliza a API local por padrão. Para testar o acesso com as contas fictícias da carga 006, consulte o [guia de acesso local](docs/modulos/acesso-exames.md#teste-local).

## Contexto acadêmico e reconhecimento

O projeto adapta o **Univale Helpdesk**, material didático fornecido pelo professor, ao tema de acompanhamento de exames e pacientes e ao esquema de dados atribuído à avaliação. O desenvolvimento contou com apoio de ferramentas de IA.

Esta versão destina-se à demonstração acadêmica e ao aprendizado, com execução local e dados fictícios. Não é um sistema clínico em produção.
