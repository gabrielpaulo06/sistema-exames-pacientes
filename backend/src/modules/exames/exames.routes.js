const express = require("express");
const { z } = require("zod");
const controller = require("./exames.controller");
const { validate, idParam } = require("../../shared/validate");

const status = z.enum(["agendado", "realizado", "cancelado"], { error: "Status do exame inválido." });
const referencia = z.number({ error: ({ input }) => input === undefined ? "Selecione um cadastro." : "Identificador inválido." })
  .int("Identificador inválido.")
  .positive("Number must be greater than 0")
  .max(4294967295, "Number must be less than or equal to 4294967295");
const data = z.string().date("Informe uma data válida.")
  .refine((valor) => valor >= "1000-01-01", "Informe uma data válida.").nullable().optional();
const resumo = z.string().trim()
  .refine((valor) => Buffer.byteLength(valor, "utf8") <= 65535, "O resumo excede o tamanho permitido.")
  .transform((valor) => valor || null).nullable().optional();

const campos = z.object({
  id_paciente: referencia,
  id_tipo_exame: referencia,
  status: status.optional(),
  data_agendamento: data,
  data_realizacao: data,
  resultado_resumo: resumo
}).strict();
const parcial = campos.partial().refine((dados) => Object.keys(dados).length > 0, "Envie ao menos um campo para alterar.");
const filtros = z.object({ busca: z.string().trim().max(120).optional(), status: status.optional() }).strict();

const admin = express.Router();
const meusExames = express.Router();

function respostaPrivada(req, res, next) {
  res.set("Cache-Control", "private, no-store");
  next();
}

admin.use(respostaPrivada);
admin.get("/", validate({ query: filtros }), controller.listar);
admin.get("/:id", validate({ params: idParam }), controller.consultar);
admin.post("/", validate({ body: campos }), controller.criar);
admin.patch("/:id", validate({ params: idParam, body: parcial }), controller.atualizar);
admin.delete("/:id", validate({ params: idParam }), controller.excluir);

meusExames.use(respostaPrivada);
meusExames.get("/", validate({ query: filtros }), controller.listarProprios);
meusExames.get("/:id", validate({ params: idParam }), controller.consultarProprio);

module.exports = { admin, meusExames };
