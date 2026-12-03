const service = require("./cadastros-exames.service");
const { ok, created, wrapAll } = require("../../shared/http");

function criarController(cadastro) {
  return wrapAll({
    async listar(req, res) {
      return ok(res, await service.listar(cadastro, req.query));
    },

    async consultar(req, res) {
      return ok(res, await service.buscarPorId(cadastro, req.params.id));
    },

    async criar(req, res) {
      return created(res, await service.criar(cadastro, req.body), { message: "Cadastro criado." });
    },

    async atualizar(req, res) {
      const item = await service.atualizar(cadastro, req.params.id, req.body);
      return ok(res, item, { message: "Cadastro atualizado." });
    }
  });
}

module.exports = { criarController };
