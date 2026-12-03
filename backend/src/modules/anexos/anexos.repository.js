const { pool } = require("../../config/db");

const METADADOS = `a.id_anexo_exame, a.nome_arquivo, a.url,
  DATE_FORMAT(a.data_cadastro, '%Y-%m-%d') AS data_cadastro`;

async function listar(idExame, titular) {
  const condicao = titular ? "AND p.id_paciente = ? AND p.user_id = ? AND p.ativo = TRUE" : "";
  const valores = titular ? [idExame, titular.paciente_id, titular.id] : [idExame];
  const [linhas] = await pool.execute(
    `SELECT ${METADADOS} FROM exames e
     JOIN pacientes p ON p.id_paciente = e.id_paciente
     LEFT JOIN anexos_exames a ON a.id_exame = e.id_exame
     WHERE e.id_exame = ? ${condicao}
     ORDER BY a.id_anexo_exame DESC`,
    valores
  );
  // A junção retorna uma linha sem anexo quando o exame existe e a lista está vazia.
  if (!linhas.length) return null;
  return linhas.filter((linha) => linha.id_anexo_exame !== null);
}

async function buscarArquivo(url, titular) {
  const condicao = titular ? "AND p.id_paciente = ? AND p.user_id = ? AND p.ativo = TRUE" : "";
  const valores = titular ? [url, titular.paciente_id, titular.id] : [url];
  const [linhas] = await pool.execute(
    `SELECT a.nome_arquivo, a.conteudo FROM anexos_exames a
     JOIN exames e ON e.id_exame = a.id_exame
     JOIN pacientes p ON p.id_paciente = e.id_paciente
     WHERE a.url = ? ${condicao}`,
    valores
  );
  return linhas[0] ?? null;
}

async function inserir(idExame, nome, url, conteudo) {
  const [resultado] = await pool.execute(
    `INSERT INTO anexos_exames (id_exame, nome_arquivo, url, conteudo)
     SELECT id_exame, ?, ?, ? FROM exames WHERE id_exame = ?`,
    [nome, url, conteudo, idExame]
  );
  return resultado.affectedRows ? resultado.insertId : null;
}

async function excluir(idExame, idAnexo) {
  const [resultado] = await pool.execute(
    "DELETE FROM anexos_exames WHERE id_exame = ? AND id_anexo_exame = ?",
    [idExame, idAnexo]
  );
  return resultado.affectedRows === 1;
}

module.exports = { listar, buscarArquivo, inserir, excluir };
