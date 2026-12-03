const repository = require("./exames.repository");
const { withTransaction } = require("../../config/db");
const { badRequest, notFound } = require("../../shared/errors");
const { mergeDefined } = require("../../shared/http");

async function consultar(id, titular, conn) {
  const exame = await repository.buscarPorId(id, titular, conn);
  if (!exame) throw notFound("Exame não encontrado.");
  return exame;
}

async function validarExame(dados, anterior, conn) {
  if (dados.status === "realizado") {
    if (!dados.data_realizacao) throw badRequest("Informe a data de realização do exame.");
  } else if (dados.data_realizacao !== null || dados.resultado_resumo !== null) {
    throw badRequest("Data de realização e resultado só podem ser registrados em um exame realizado.");
  }
  // O histórico pode continuar ligado a um cadastro desativado depois da criação.
  if (dados.id_paciente !== anterior?.id_paciente && !(await repository.pacienteAtivo(dados.id_paciente, conn))) {
    throw badRequest("Selecione um paciente ativo.");
  }
  if (dados.id_tipo_exame !== anterior?.id_tipo_exame && !(await repository.tipoAtivo(dados.id_tipo_exame, conn))) {
    throw badRequest("Selecione um tipo de exame ativo.");
  }
}

async function criar(dados) {
  const exame = { status: "agendado", data_agendamento: null, data_realizacao: null, resultado_resumo: null, ...dados };
  return withTransaction(async (conn) => {
    await validarExame(exame, null, conn);
    const id = await repository.inserir(exame, conn);
    return consultar(id, null, conn);
  });
}

async function atualizar(id, alteracoes) {
  return withTransaction(async (conn) => {
    const anterior = await repository.buscarParaEditar(id, conn);
    if (!anterior) throw notFound("Exame não encontrado.");
    const exame = mergeDefined(anterior, alteracoes);
    await validarExame(exame, anterior, conn);
    await repository.atualizar(id, exame, conn);
    return consultar(id, null, conn);
  });
}

async function excluir(id) {
  if (!(await repository.excluir(id))) throw notFound("Exame não encontrado.");
}

module.exports = { listar: repository.listar, consultar, criar, atualizar, excluir };
