const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { unauthorized, forbidden } = require("./errors");
const contas = require("../modules/auth/auth.repository");

// Perfis de acesso (fonte única; o frontend usa os mesmos nomes).
const PERFIS = { USUARIO: "usuario", ADMIN: "admin" };

function contaApta(usuario) {
  return Boolean(usuario?.ativo && (
    (usuario.perfil === PERFIS.ADMIN && usuario.paciente_id === null) ||
    (usuario.perfil === PERFIS.USUARIO && usuario.paciente_id && usuario.paciente_ativo)
  ));
}

function gerarTokenAcesso(usuario, sessaoId) {
  return jwt.sign(
    { sub: String(usuario.id), sid: sessaoId },
    env.auth.jwtSecret,
    { expiresIn: env.auth.acessoExpiraEm, algorithm: "HS256" }
  );
}

function lerTokenAcesso(authorization = "") {
  const [tipo, token] = authorization.split(" ");
  if (tipo !== "Bearer" || !token) throw unauthorized();

  let dados;
  try {
    // algorithms fixo: não aceita token assinado de outro jeito (ex.: "none").
    dados = jwt.verify(token, env.auth.jwtSecret, { algorithms: ["HS256"] });
  } catch (erro) {
    const expirado = erro.name === "TokenExpiredError";
    throw unauthorized(expirado ? "Sessão expirada." : "Sessão inválida. Faça login novamente.", { code: expirado ? "TOKEN_EXPIRADO" : "TOKEN_INVALIDO" });
  }

  const usuarioId = Number(dados.sub);
  if (!Number.isSafeInteger(usuarioId) || usuarioId < 1 || !Number.isSafeInteger(dados.sid) || dados.sid < 1) {
    throw unauthorized("Sessão inválida. Faça login novamente.", { code: "TOKEN_INVALIDO" });
  }
  return { usuarioId, sessaoId: dados.sid };
}

// Valida o JWT e consulta a sessão e as permissões atuais no banco.
function autenticar(req, res, next) {
  let acesso;
  try {
    acesso = lerTokenAcesso(req.headers.authorization);
  } catch (erro) {
    return next(erro);
  }

  return contas.buscarPorSessao(acesso.usuarioId, acesso.sessaoId).then((usuario) => {
    if (!contaApta(usuario)) return next(unauthorized("Sessão encerrada. Faça login."));
    req.usuario = usuario;
    req.sessaoId = acesso.sessaoId;
    return next();
  }).catch(next);
}

// Quem ainda está com a senha temporária só pode usar as rotas de /api/auth (para trocá-la).
function exigirSenhaTrocada(req, res, next) {
  if (req.usuario?.trocar_senha) return next(forbidden("Troque sua senha temporária para continuar.", { code: "TROCAR_SENHA" }));
  return next();
}

// Exige um dos perfis. Uso: router.post("/", exigirPerfil(PERFIS.ADMIN), ...)
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!perfis.includes(req.usuario?.perfil)) return next(forbidden());
    return next();
  };
}

module.exports = { PERFIS, contaApta, gerarTokenAcesso, lerTokenAcesso, autenticar, exigirSenhaTrocada, exigirPerfil };
