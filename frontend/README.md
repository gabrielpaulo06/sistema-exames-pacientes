# Frontend de Exames e Pacientes

Interface React com Vite, Tailwind, React Router e TanStack Query. O guia de instalação e os comandos estão no [README principal](../README.md#frontend).

## Estrutura

```text
src/
  main.jsx                  Providers e ponto de entrada
  routes.jsx                Rotas públicas e protegidas
  layouts/                  Login e navegação da aplicação
  components/ui/            Componentes compartilhados
  features/auth/            Login, sessão, início e Administração
  features/cadastros-exames/  Pacientes e tipos de exames
  features/exames/          Exames, Meus Exames e anexos
  lib/                      Cliente HTTP, tema e formatação
```

## Execução local

O Vite atende em `http://localhost:5173` e exige que a porta 5173 esteja livre. O cliente usa `http://localhost:3000/api` por padrão. Para outra URL, use `VITE_API_URL` em `.env.local`.

As consultas e mutações passam pelos hooks de cada funcionalidade e pelo cliente em `src/lib/api.js`. A interface usa rotas protegidas por sessão e perfil. As permissões também são verificadas pela API. [Fluxo de acesso](../docs/modulos/acesso-exames.md)

O build do Docker usa `VITE_API_URL=/api`. O Express serve a interface compilada e entrega o HTML principal quando uma página é aberta por URL direta.
