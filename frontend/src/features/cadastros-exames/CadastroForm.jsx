import { useState } from "react";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

export function CadastroForm({ formId, campos, item, erro, salvando, onSalvar }) {
  const [valores, setValores] = useState(
    () => Object.fromEntries(campos.map(({ nome }) => [nome, item?.[nome] ?? ""]))
  );
  const erros = Object.fromEntries((erro?.details ?? []).map(({ campo, mensagem }) => [campo, mensagem]));

  function enviar(evento) {
    evento.preventDefault();
    if (!salvando) onSalvar(valores);
  }

  return (
    <form id={formId} className="flex flex-col gap-4" onSubmit={enviar}>
      {erro && (!erro.details?.length || erros[""]) && <Alert tom="perigo">{erro.message}</Alert>}
      {campos.map(({ nome, rotulo, multiline, required, ...props }) => {
        const Controle = multiline ? Textarea : Input;
        return (
          <Field key={nome} rotulo={rotulo} erro={erros[nome]} obrigatorio={required}>
            <Controle
              {...props}
              required={required}
              disabled={salvando}
              value={valores[nome]}
              onChange={(evento) => setValores((atuais) => ({ ...atuais, [nome]: evento.target.value }))}
            />
          </Field>
        );
      })}
    </form>
  );
}
