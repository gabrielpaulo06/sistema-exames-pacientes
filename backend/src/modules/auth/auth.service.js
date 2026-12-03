const crypto = require("crypto");
const env = require("../../config/env");
const { withTransaction } = require("../../config/db");
const usuarios = require("./auth.repository");
const sessoes = require("./sessoes.repository");
const { contaApta, gerarTokenAcesso } = require("../../shared/auth");
const senhas = require("../../shared/senhas");
const { badRequest, unauthorized, forbidden } = require("../../shared/errors");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// O que o frontend pode saber do usuário (nunca a senha).
function publico(u) {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    paciente_id: u.paciente_id,
    trocar_senha: Boolean(u.trocar_senha)
  };
}

/**
 * Abre uma sessão: token de acesso (JWT curto, vai no corpo) + refresh token (longo, vai no cookie).
 * No banco fica só o hash do refresh token.
 */
function prepararRefresh(userAgent) {
  const refreshToken = crypto.randomBytes(48).toString("hex");
  const expiraEm = new Date(Date.now() + env.auth.sessaoDias * 24 * 60 * 60 * 1000);
  const registro = {
    token_hash: hashToken(refreshToken),
    user_agent: userAgent?.slice(0, 255) ?? null,
    expira_em: expiraEm
  };
  return { refreshToken, expiraEm, registro };
}

function respostaSessao(usuario, sessaoId, { refreshToken, expiraEm }) {
  return { token: gerarTokenAcesso(usuario, sessaoId), refreshToken, expiraEm, usuario: publico(usuario) };
}

async function login({ email, senha }, userAgent) {
  const usuario = await usuarios.buscarParaLogin(email);
  const senhaConfere = await senhas.conferir(senha, usuario?.senha_hash ?? senhas.HASH_FALSO);
  // Mesma mensagem para e-mail inexistente e senha errada.
  if (!usuario || !senhaConfere) throw unauthorized("E-mail ou senha incorretos.");
  if (!contaApta(usuario)) throw forbidden("Conta sem acesso. Procure o administrador.");

  const refresh = prepararRefresh(userAgent);
  return withTransaction(async (conn) => {
    if ((await usuarios.buscarSenhaHash(usuario.id, conn)) !== usuario.senha_hash) {
      throw unauthorized("E-mail ou senha incorretos.");
    }
    await usuarios.registrarAcesso(usuario.id, conn);
    const sessaoId = await sessoes.criar({ usuario_id: usuario.id, ...refresh.registro }, conn);
    return respostaSessao(usuario, sessaoId, refresh);
  });
}

// Troca o refresh da mesma sessão para que o logout invalide também os JWTs emitidos para ela.
async function renovar(refreshToken, userAgent) {
  if (!refreshToken) throw unauthorized("Sessão encerrada. Faça login.");
  const hashAtual = hashToken(refreshToken);
  const sessao = await sessoes.buscarValidaPorHash(hashAtual);
  if (!sessao) throw unauthorized("Sessão encerrada. Faça login.");

  const usuario = await usuarios.buscarPorSessao(sessao.usuario_id, sessao.id);
  if (!contaApta(usuario)) throw unauthorized("Sessão encerrada. Faça login.");
  const refresh = prepararRefresh(userAgent);
  const resposta = respostaSessao(usuario, sessao.id, refresh);
  if (!(await sessoes.rotacionar(sessao.id, hashAtual, refresh.registro))) {
    throw unauthorized("Sessão encerrada. Faça login.");
  }
  return resposta;
}

async function sair(refreshToken, acesso) {
  // O JWT permite revogar a sessão mesmo se outra aba já rotacionou o cookie recebido.
  if (acesso) await sessoes.revogarPorId(acesso.sessaoId, acesso.usuarioId);
  if (refreshToken) await sessoes.revogarPorHash(hashToken(refreshToken));
}

async function trocarSenha(usuario, sessaoId, { senha_atual, nova_senha }) {
  const hashAtual = await usuarios.buscarSenhaHash(usuario.id);
  if (!hashAtual || !(await senhas.conferir(senha_atual, hashAtual))) throw badRequest("Senha atual incorreta.");
  if (senha_atual === nova_senha) throw badRequest("A nova senha precisa ser diferente da atual.");

  const novoHash = await senhas.gerarHash(nova_senha);
  await withTransaction(async (conn) => {
    if (!(await usuarios.atualizarSenha(usuario.id, hashAtual, novoHash, conn))) {
      throw badRequest("A senha foi alterada. Confira a senha atual e tente novamente.");
    }
    await sessoes.revogarOutras(usuario.id, sessaoId, conn);
  });
  return {
    data: { token: gerarTokenAcesso(usuario, sessaoId), usuario: publico({ ...usuario, trocar_senha: false }) },
    message: "Senha alterada com sucesso."
  };
}

module.exports = { login, renovar, sair, publico, trocarSenha };
