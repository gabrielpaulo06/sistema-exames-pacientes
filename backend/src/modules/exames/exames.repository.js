const { pool } = require("../../config/db");

const CAMPOS = `e.id_exame, e.id_paciente, e.id_tipo_exame, e.status, e.resultado_resumo,
  DATE_FORMAT(e.data_agendamento, '%Y-%m-%d') AS data_agendamento,
  DATE_FORMAT(e.data_realizacao, '%Y-%m-%d') AS data_realizacao`;

const CONSULTA = `SELECT ${CAMPOS}, p.nome AS paciente, t.nome AS tipo_exame
  FROM exames e
  JOIN pacientes p ON p.id_paciente = e.id_paciente
  JOIN tipos_exames t ON t.id_tipo_exame = e.id_tipo_exame`;

function montarFiltro({ id, busca, status }, titular) {
  const condicoes = [];
  const valores = [];
  if (titular) {
    condicoes.push("e.id_paciente = ? AND p.user_id = ?");
    valores.push(titular.paciente_id, titular.id);
  }
  if (id !== undefined) {
    condicoes.push("e.id_exame = ?");
    valores.push(id);
  }
  if (status) {
    condicoes.push("e.status = ?");
    valores.push(status);
  }
  if (busca) {
    condicoes.push("(LOCATE(?, p.nome) > 0 OR LOCATE(?, t.nome) > 0)");
    valores.push(busca, busca);
  }
  return { where: condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "", valores };
}

async function listar(filtros, titular) {
  const { where, valores } = montarFiltro(filtros, titular);
  const [linhas] = await pool.query(
    `${CONSULTA} ${where} ORDER BY COALESCE(e.data_realizacao, e.data_agendamento) DESC, e.id_exame DESC`,
    valores
  );
  return linhas;
}

async function buscarPorId(id, titular, conn = pool) {
  const { where, valores } = montarFiltro({ id }, titular);
  const [linhas] = await conn.query(`${CONSULTA} ${where}`, valores);
  return linhas[0] ?? null;
}

async function buscarParaEditar(id, conn) {
  const [linhas] = await conn.query(`SELECT ${CAMPOS} FROM exames e WHERE e.id_exame = ? FOR UPDATE`, [id]);
  return linhas[0] ?? null;
}

async function pacienteAtivo(id, conn) {
  const [linhas] = await conn.query("SELECT ativo FROM pacientes WHERE id_paciente = ? FOR SHARE", [id]);
  return Boolean(linhas[0]?.ativo);
}

async function tipoAtivo(id, conn) {
  const [linhas] = await conn.query("SELECT ativo FROM tipos_exames WHERE id_tipo_exame = ? FOR SHARE", [id]);
  return Boolean(linhas[0]?.ativo);
}

function valoresExame(dados) {
  return [dados.id_paciente, dados.id_tipo_exame, dados.data_agendamento, dados.data_realizacao, dados.resultado_resumo, dados.status];
}

async function inserir(dados, conn) {
  const [resultado] = await conn.query(
    `INSERT INTO exames (id_paciente, id_tipo_exame, data_agendamento, data_realizacao, resultado_resumo, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    valoresExame(dados)
  );
  return resultado.insertId;
}

async function atualizar(id, dados, conn) {
  await conn.query(
    `UPDATE exames SET id_paciente = ?, id_tipo_exame = ?, data_agendamento = ?, data_realizacao = ?,
     resultado_resumo = ?, status = ? WHERE id_exame = ?`,
    [...valoresExame(dados), id]
  );
}

async function excluir(id) {
  const [resultado] = await pool.query("DELETE FROM exames WHERE id_exame = ?", [id]);
  return resultado.affectedRows === 1;
}

module.exports = { listar, buscarPorId, buscarParaEditar, pacienteAtivo, tipoAtivo, inserir, atualizar, excluir };
