const { pool } = require("../../config/db");

// Tabela, chave e colunas vêm unicamente da configuração interna das rotas.
async function listar(cadastro, { busca, ativo }) {
  const filtros = [];
  const valores = [];
  if (busca) {
    filtros.push("LOCATE(?, nome) > 0");
    valores.push(busca);
  }
  if (ativo !== undefined) {
    filtros.push("ativo = ?");
    valores.push(ativo);
  }
  const where = filtros.length ? `WHERE ${filtros.join(" AND ")}` : "";
  const [linhas] = await pool.query(
    `SELECT ${cadastro.selecao} FROM ${cadastro.tabela} ${where} ORDER BY nome, ${cadastro.chave}`,
    valores
  );
  return linhas;
}

async function buscarPorId(cadastro, id, conn = pool) {
  const [linhas] = await conn.query(
    `SELECT ${cadastro.selecao} FROM ${cadastro.tabela} WHERE ${cadastro.chave} = ?`,
    [id]
  );
  return linhas[0] ?? null;
}

async function inserir(cadastro, dados, conn) {
  const colunas = Object.keys(dados);
  const [resultado] = await conn.query(
    `INSERT INTO ${cadastro.tabela} (${colunas.join(", ")}) VALUES (${colunas.map(() => "?").join(", ")})`,
    Object.values(dados)
  );
  return resultado.insertId;
}

async function atualizar(cadastro, id, dados, conn) {
  const colunas = Object.keys(dados);
  await conn.query(
    `UPDATE ${cadastro.tabela} SET ${colunas.map((coluna) => `${coluna} = ?`).join(", ")} WHERE ${cadastro.chave} = ?`,
    [...Object.values(dados), id]
  );
}

module.exports = { listar, buscarPorId, inserir, atualizar };
