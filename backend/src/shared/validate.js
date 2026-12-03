const { z } = require("zod");

function mensagemPadrao({ code, expected, input, keys, values }) {
  // Mantém as mensagens padrão usadas pela API antes da atualização do Zod.
  if (code === "unrecognized_keys") {
    return `Unrecognized key(s) in object: ${keys.map((chave) => `'${chave}'`).join(", ")}`;
  }
  if (code === "invalid_value") {
    const opcoes = values.map((valor) => `'${valor}'`).join(" | ");
    if (typeof input === "string") return `Invalid enum value. Expected ${opcoes}, received '${input}'`;
    expected = opcoes;
  }
  if (code === "invalid_type" || code === "invalid_value") {
    if (input === undefined) return "Required";
    const tipo = input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
    return `Expected ${expected}, received ${tipo}`;
  }
}

/**
 * Middleware de validação: confere body/params/query com schemas Zod.
 * Se passar, troca o valor original pelo valor já limpo (trim, números convertidos...).
 * Se falhar, o ZodError vai para o errorHandler (400).
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      for (const parte of ["params", "query", "body"]) {
        if (schemas[parte]) req[parte] = schemas[parte].parse(req[parte] ?? {}, { error: mensagemPadrao });
      }
      next();
    } catch (erro) {
      next(erro);
    }
  };
}

// Peças reutilizadas pelos schemas dos módulos.
// Id numérico positivo; aceita "3" ou 3 (vindo de URL ou de formulário).
const id = (mensagem = "Id inválido.") =>
  z.coerce.number({ error: mensagem }).int(mensagem).positive(mensagem);

const idParam = z.object({ id: id() });

const stringObrigatoria = (mensagem) =>
  z.string({ error: ({ input }) => input === undefined ? mensagem : undefined });

const textoObrigatorio = (rotulo, max) =>
  z
    .string({ error: `Informe ${rotulo}.` })
    .trim()
    .min(1, `Informe ${rotulo}.`)
    .max(max, `${rotulo[0].toUpperCase()}${rotulo.slice(1)} deve ter no máximo ${max} caracteres.`);

module.exports = { validate, id, idParam, stringObrigatoria, textoObrigatorio };
