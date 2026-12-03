# Segurança do sistema de exames

## Credenciais e uso local

Mantenha `backend/.env` e dados reais fora do repositório. Os arquivos `.env.example` do backend e do frontend são modelos públicos. Gere um segredo JWT exclusivo para a sua instalação e use dados fictícios nos testes. [Instalação local](../README.md#instalação-e-configuração)

## Proteções da aplicação

- Login com bcrypt e limitação de tentativas. O JWT é associado a uma sessão ativa no banco. O cookie de renovação é `HttpOnly` e o banco guarda apenas o hash do token.
- As rotas administrativas exigem o perfil `admin`. Para usuários comuns, as consultas de exames e anexos verificam o vínculo com o paciente.
- Os PDFs ficam no MySQL. O envio valida tipo, extensão, assinatura e tamanho. O download exige autorização e usa `Cache-Control: private, no-store`.
- A API valida estruturas de dados com Zod, usa consultas parametrizadas e aplica cabeçalhos com Helmet.
- A API limita os corpos JSON a 100 KB e recusa corpos JSON compactados com HTTP 415.
- No modo de produção, a interface e a API compartilham a origem HTTPS e o cookie de renovação usa `Secure` e `SameSite=Lax`. No desenvolvimento, o CORS com credenciais é restrito à origem configurada para o Vite.
- Use uma conta MySQL com permissões limitadas às operações da API nas tabelas de `exames_pacientes_portfolio`. A imagem da aplicação inclui código, dependências de execução e o build do frontend. [Permissões da conta da API](../database/README.md#conta-mysql-da-api)

[Login e permissões](modulos/acesso-exames.md) · [Anexos PDF](modulos/exames-e-pacientes.md#anexos-pdf)
