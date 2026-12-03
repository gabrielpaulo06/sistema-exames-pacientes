const service = require("./exames.service");
const { ok, created, wrapAll } = require("../../shared/http");

module.exports = wrapAll({
  async listar(req, res) {
    return ok(res, await service.listar(req.query));
  },
  async consultar(req, res) {
    return ok(res, await service.consultar(req.params.id));
  },
  async listarProprios(req, res) {
    return ok(res, await service.listar(req.query, req.usuario));
  },
  async consultarProprio(req, res) {
    return ok(res, await service.consultar(req.params.id, req.usuario));
  },
  async criar(req, res) {
    return created(res, await service.criar(req.body), { message: "Exame cadastrado." });
  },
  async atualizar(req, res) {
    return ok(res, await service.atualizar(req.params.id, req.body), { message: "Exame atualizado." });
  },
  async excluir(req, res) {
    await service.excluir(req.params.id);
    return ok(res, null, { message: "Exame excluído." });
  }
});
