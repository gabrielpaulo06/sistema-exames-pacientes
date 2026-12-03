const { randomUUID } = require("node:crypto");
const { AppError, badRequest, notFound } = require("../../shared/errors");
const repository = require("./anexos.repository");

const LIMITE_PDF = 5 * 1024 * 1024;

async function listar(idExame, titular) {
  const anexos = await repository.listar(idExame, titular);
  if (!anexos) throw notFound("Exame não encontrado.");
  return anexos;
}

function caminhoDownload(chave) {
  return `/api/anexos/${chave}/download`;
}

async function baixar(chave, titular) {
  const arquivo = await repository.buscarArquivo(caminhoDownload(chave), titular);
  if (!arquivo) throw notFound("Anexo não encontrado.");
  return arquivo;
}

async function enviar(idExame, nome, conteudo) {
  if (!Buffer.isBuffer(conteudo) || conteudo.length === 0) throw badRequest("Envie um arquivo PDF.");
  if (conteudo.length > LIMITE_PDF) throw new AppError(413, "O PDF deve ter até 5 MB.");
  if (!/^%PDF-\d\.\d(?:\r\n|\r|\n)/.test(conteudo.toString("latin1", 0, 10))) {
    throw new AppError(415, "O arquivo não tem uma assinatura PDF válida.");
  }

  const url = caminhoDownload(randomUUID());
  const idAnexo = await repository.inserir(idExame, nome, url, conteudo);
  if (!idAnexo) throw notFound("Exame não encontrado.");
  return { id_anexo_exame: idAnexo, nome_arquivo: nome, url };
}

async function excluir(idExame, idAnexo) {
  if (!(await repository.excluir(idExame, idAnexo))) throw notFound("Anexo não encontrado.");
}

module.exports = { LIMITE_PDF, listar, baixar, enviar, excluir };
