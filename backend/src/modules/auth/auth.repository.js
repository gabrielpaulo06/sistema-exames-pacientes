const { pool } = require("../../config/db");

const CONTAS = `
  FROM usuarios u
  LEFT JOIN perfis pf ON pf.user_id = u.id
  LEFT JOIN pacientes p ON p.user_id = u.id
`;
const CAMPOS = `
  u.id, u.email, u.ativo, u.trocar_senha, pf.nome, pf.perfil,
  p.id_paciente AS paciente_id, p.ativo AS paciente_ativo
`;

async function buscarParaLogin(email) {
  const [linhas] = await pool.query(`SELECT ${CAMPOS}, u.senha_hash ${CONTAS} WHERE u.email = ?`, [email]);
  return linhas[0] ?? null;
}

async function buscarPorSessao(usuarioId, sessaoId) {
  const [linhas] = await pool.query(
    `SELECT ${CAMPOS} ${CONTAS}
     JOIN sessoes s ON s.usuario_id = u.id
     WHERE u.id = ? AND s.id = ? AND s.revogado_em IS NULL AND s.expira_em > NOW()`,
    [usuarioId, sessaoId]
  );
  return linhas[0] ?? null;
}

async function registrarAcesso(id, conn = pool) {
  await conn.query("UPDATE usuarios SET ultimo_acesso = NOW() WHERE id = ?", [id]);
}

async function buscarSenhaHash(id, conn) {
  // Dentro de uma transação, o bloqueio serializa login e troca de senha da conta.
  const bloqueio = conn ? " FOR UPDATE" : "";
  const [linhas] = await (conn ?? pool).query(`SELECT senha_hash FROM usuarios WHERE id = ?${bloqueio}`, [id]);
  return linhas[0]?.senha_hash ?? null;
}

async function atualizarSenha(id, hashAtual, novoHash, conn = pool) {
  const [resultado] = await conn.query(
    "UPDATE usuarios SET senha_hash = ?, trocar_senha = FALSE WHERE id = ? AND senha_hash = ?",
    [novoHash, id, hashAtual]
  );
  return resultado.affectedRows === 1;
}

module.exports = { buscarParaLogin, buscarPorSessao, registrarAcesso, buscarSenhaHash, atualizarSenha };
