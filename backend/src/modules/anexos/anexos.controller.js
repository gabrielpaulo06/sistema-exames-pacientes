const service = require("./anexos.service");
const { ok, created, wrapAll } = require("../../shared/http");
const { PERFIS } = require("../../shared/auth");

function titular(req) {
  return req.usuario.perfil === PERFIS.USUARIO ? req.usuario : null;
}

module.exports = wrapAll({
  async listar(req, res) {
    return ok(res, await service.listar(req.params.id, titular(req)));
  },

  async baixar(req, res) {
    const arquivo = await service.baixar(req.params.chave, titular(req));
    const nomeUtf8 = encodeURIComponent(arquivo.nome_arquivo)
      .replace(/['()*]/g, (caractere) => `%${caractere.charCodeAt(0).toString(16).toUpperCase()}`);
    res.set("Content-Disposition", `attachment; filename="anexo.pdf"; filename*=UTF-8''${nomeUtf8}`);
    res.type("application/pdf");
    res.set("Content-Length", String(arquivo.conteudo.length));
    return res.end(arquivo.conteudo);
  },

  async enviar(req, res) {
    const anexo = await service.enviar(req.params.id, req.nomeArquivo, req.body);
    return created(res, anexo, { message: "PDF anexado." });
  },

  async excluir(req, res) {
    await service.excluir(req.params.id, req.params.anexo);
    return ok(res, null, { message: "Anexo excluído." });
  }
});
