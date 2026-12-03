const repository = require("./cadastros-exames.repository");
const { withTransaction } = require("../../config/db");
const { notFound } = require("../../shared/errors");

const publico = (item) => ({ ...item, ativo: Boolean(item.ativo) });

async function listar(cadastro, filtros) {
  return (await repository.listar(cadastro, filtros)).map(publico);
}

async function buscarPorId(cadastro, id, conn) {
  const item = await repository.buscarPorId(cadastro, id, conn);
  if (!item) throw notFound("Registro não encontrado.");
  return publico(item);
}

async function criar(cadastro, dados) {
  return withTransaction(async (conn) => {
    const id = await repository.inserir(cadastro, dados, conn);
    return buscarPorId(cadastro, id, conn);
  });
}

async function atualizar(cadastro, id, dados) {
  return withTransaction(async (conn) => {
    await repository.atualizar(cadastro, id, dados, conn);
    return buscarPorId(cadastro, id, conn);
  });
}

module.exports = { listar, buscarPorId, criar, atualizar };
