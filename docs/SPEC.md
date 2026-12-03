# Especificação — Sistema de Acompanhamento de Exames e Pacientes

Trabalho individual da Univale desenvolvido para o tema e o esquema MySQL atribuídos pelo professor. O sistema permite gerenciar pacientes e exames e consultar resultados e PDFs por paciente. Foi validado para execução local.

## Documentos

| Documento | Conteúdo |
|---|---|
| [README principal](../README.md) | Objetivo, funcionalidades, instalação local e reconhecimento do projeto de referência |
| [Login e permissões](modulos/acesso-exames.md) | Autenticação, renovação, perfis e verificação local |
| [Exames e pacientes](modulos/exames-e-pacientes.md) | Dados, cadastros, exames e anexos |
| [Banco de dados](../database/README.md) | Migrações 005 e 006 |
| [Segurança](seguranca.md) | Proteções da aplicação |

## Perfis e regras

- O administrador gerencia pacientes, tipos de exames, exames e anexos.
- A conta comum consulta apenas os exames, resultados e PDFs do paciente vinculado à sessão.
- Pacientes e tipos de exames podem ser desativados sem perda de vínculos existentes. Exames e anexos podem ser excluídos pelo administrador.
- A API valida sessão, perfil e titularidade. A interface apresenta a navegação e as ações de cada perfil.
- A migração 005 cria as tabelas e os relacionamentos no banco local existente `exames_pacientes_portfolio`. A 006 oferece dados fictícios opcionais para uso local. O autor controla a execução das migrações.

## Arquitetura

### Stack e bibliotecas

| Camada | Tecnologias |
|---|---|
| Interface | React 18, Vite, Tailwind CSS 4, componentes próprios e ícones Lucide |
| Navegação e dados | React Router 7, TanStack Query 5 e cliente HTTP compartilhado |
| API | Node.js, Express 4 e validação com Zod 4 |
| Autenticação | bcrypt, JWT e cookie de renovação `HttpOnly` |
| Persistência | MySQL com `mysql2`, consultas parametrizadas e armazenamento binário de PDFs |

### Módulos ativos

| Módulo da API | Responsabilidade |
|---|---|
| `auth` | Login, sessão, logout e troca de senha |
| `cadastros-exames` | Pacientes e tipos de exames |
| `exames` | Gerenciamento administrativo e consulta individual |
| `anexos` | Listagem, envio, download e exclusão de PDFs |

O frontend organiza as funcionalidades em `src/features/`, componentes compartilhados em `src/components/ui/` e rotas em `src/routes.jsx`. O backend expõe a API sob `/api`, com regras e acesso ao banco separados por módulo.

Na execução local, o Vite atende em `http://localhost:5173` e o Express expõe `http://localhost:3000/api`, com MySQL local. No modo de produção da imagem Docker, o Express serve o React compilado e a API na mesma origem e recebe a configuração do MySQL por variáveis de ambiente.
