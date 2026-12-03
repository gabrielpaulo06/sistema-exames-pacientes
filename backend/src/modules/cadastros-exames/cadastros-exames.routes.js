const express = require("express");
const { z } = require("zod");
const { validate, idParam, stringObrigatoria, textoObrigatorio } = require("../../shared/validate");
const { criarController } = require("./cadastros-exames.controller");

const dataLocal = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
const nascimento = stringObrigatoria("Informe a data de nascimento.")
  .date("Informe uma data de nascimento válida.")
  .refine((data) => data >= "1000-01-01" && data <= dataLocal.format(new Date()), "Informe uma data de nascimento válida.");
const telefone = z.string().trim().max(20, "Use até 20 caracteres no telefone.")
  .refine((valor) => valor === "" || (/^\+?[\d ().-]+$/.test(valor) && /\d/.test(valor)), "Informe um telefone válido.")
  .nullable().optional();
const descricao = z.string().trim().max(2000, "Use até 2000 caracteres na descrição.").nullable().optional();
const vazioParaNull = (valor) => valor === "" ? null : valor;

const cadastros = [
  {
    rota: "/pacientes",
    tabela: "pacientes",
    chave: "id_paciente",
    selecao: "id_paciente, user_id, nome, DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento, telefone, ativo",
    campos: { nome: textoObrigatorio("o nome", 120), data_nascimento: nascimento, telefone: telefone.transform(vazioParaNull) }
  },
  {
    rota: "/tipos-exames",
    tabela: "tipos_exames",
    chave: "id_tipo_exame",
    selecao: "id_tipo_exame, nome, descricao, ativo",
    campos: { nome: textoObrigatorio("o nome", 100), descricao: descricao.transform(vazioParaNull) }
  }
];

const filtros = z.object({
  busca: z.string().trim().max(120, "Use até 120 caracteres na busca.").optional(),
  ativo: z.enum(["0", "1"]).transform((valor) => valor === "1").optional()
}).strict();

const router = express.Router();

for (const cadastro of cadastros) {
  const controller = criarController(cadastro);
  const criar = z.object({ ...cadastro.campos, ativo: z.boolean().optional() }).strict();
  const atualizar = criar.partial().refine((dados) => Object.keys(dados).length > 0, "Envie ao menos um campo para alterar.");
  const detalhe = `${cadastro.rota}/:id`;

  router.get(cadastro.rota, validate({ query: filtros }), controller.listar);
  router.get(detalhe, validate({ params: idParam }), controller.consultar);
  router.post(cadastro.rota, validate({ body: criar }), controller.criar);
  router.patch(detalhe, validate({ params: idParam, body: atualizar }), controller.atualizar);
}

module.exports = router;
