const { pool } = require("../../config/db");

async function criar({ usuario_id, token_hash, user_agent, expira_em }, conn = pool) {
  const [resultado] = await conn.query("INSERT INTO sessoes (usuario_id, token_hash, user_agent, expira_em) VALUES (?, ?, ?, ?)", [
    usuario_id,
    token_hash,
    user_agent,
    expira_em
  ]);
  return resultado.insertId;
}

// Sessão válida = existe, não foi encerrada e não venceu.
async function buscarValidaPorHash(tokenHash) {
  const [linhas] = await pool.query(
    "SELECT id, usuario_id FROM sessoes WHERE token_hash = ? AND revogado_em IS NULL AND expira_em > NOW() LIMIT 1",
    [tokenHash]
  );
  return linhas[0] || null;
}

async function rotacionar(id, hashAtual, { token_hash, user_agent, expira_em }) {
  const [resultado] = await pool.query(
    `UPDATE sessoes SET token_hash = ?, user_agent = ?, expira_em = ?
     WHERE id = ? AND token_hash = ? AND revogado_em IS NULL AND expira_em > NOW()`,
    [token_hash, user_agent, expira_em, id, hashAtual]
  );
  return resultado.affectedRows === 1;
}

async function revogarPorHash(tokenHash) {
  await pool.query("UPDATE sessoes SET revogado_em = NOW() WHERE token_hash = ? AND revogado_em IS NULL", [tokenHash]);
}

async function revogarPorId(sessaoId, usuarioId) {
  await pool.query("UPDATE sessoes SET revogado_em = NOW() WHERE id = ? AND usuario_id = ? AND revogado_em IS NULL", [
    sessaoId, usuarioId
  ]);
}

async function revogarOutras(usuarioId, sessaoId, conn) {
  await conn.query(
    "UPDATE sessoes SET revogado_em = NOW() WHERE usuario_id = ? AND id <> ? AND revogado_em IS NULL",
    [usuarioId, sessaoId]
  );
}

// Encerra todas as sessões de um usuário (desativado ou senha redefinida): ele precisa entrar de novo.
async function revogarTodasDoUsuario(usuarioId) {
  await pool.query("UPDATE sessoes SET revogado_em = NOW() WHERE usuario_id = ? AND revogado_em IS NULL", [usuarioId]);
}

module.exports = { criar, buscarValidaPorHash, rotacionar, revogarPorHash, revogarPorId, revogarOutras, revogarTodasDoUsuario };
