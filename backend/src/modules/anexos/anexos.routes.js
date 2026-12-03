const express = require("express");
const { z } = require("zod");
const controller = require("./anexos.controller");
const { LIMITE_PDF } = require("./anexos.service");
const { validate, idParam, id } = require("../../shared/validate");
const { AppError, badRequest } = require("../../shared/errors");

const admin = express.Router();
const meusExames = express.Router();
const arquivos = express.Router();

function respostaPrivada(req, res, next) {
  res.set("Cache-Control", "private, no-store");
  next();
}

function validarArquivo(req, res, next) {
  const mime = req.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (mime !== "application/pdf") return next(new AppError(415, "Envie um arquivo com MIME application/pdf."));

  let nome;
  try {
    nome = decodeURIComponent(req.get("X-Nome-Arquivo") ?? "").trim();
  } catch {
    return next(badRequest("Nome do arquivo inválido."));
  }
  if (!nome || nome.length > 255 || /[/\\\u0000-\u001f\u007f]/.test(nome)) {
    return next(badRequest("Nome do arquivo inválido."));
  }
  if (!/\.pdf$/i.test(nome) || nome.length === 4) {
    return next(new AppError(415, "O arquivo deve ter extensão .pdf."));
  }

  req.nomeArquivo = nome;
  return next();
}

const lerPdf = express.raw({ type: "application/pdf", limit: LIMITE_PDF, inflate: false });
function tratarErroDoPdf(erro, req, res, next) {
  if (erro.type === "entity.too.large") return next(new AppError(413, "O PDF deve ter até 5 MB."));
  if (erro.type === "encoding.unsupported") return next(new AppError(415, "Envie o PDF sem compressão no corpo da requisição."));
  return next(erro);
}

admin.get("/:id/anexos", respostaPrivada, validate({ params: idParam }), controller.listar);
admin.post("/:id/anexos", respostaPrivada, validate({ params: idParam }), validarArquivo, lerPdf, tratarErroDoPdf, controller.enviar);
admin.delete("/:id/anexos/:anexo", respostaPrivada, validate({ params: idParam.extend({ anexo: id() }) }), controller.excluir);
meusExames.get("/:id/anexos", respostaPrivada, validate({ params: idParam }), controller.listar);
arquivos.get("/:chave/download", respostaPrivada, validate({ params: z.object({ chave: z.guid("Invalid uuid") }) }), controller.baixar);

module.exports = { admin, meusExames, arquivos };
