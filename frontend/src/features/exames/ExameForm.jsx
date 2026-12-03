import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Alert, LoadingState } from "@/components/ui/States";
import { useCadastros } from "@/features/cadastros-exames/api";
import { OpcoesStatus } from "./StatusExame";

function OpcoesCadastro({ itens, chave, idAtual, nomeAtual }) {
  const manterInativo = idAtual && !itens.some((item) => item[chave] === idAtual);
  return (
    <>
      <option value="">Selecione</option>
      {manterInativo && <option value={idAtual}>{nomeAtual} (#{idAtual}, inativo)</option>}
      {itens.map((item) => (
        <option key={item[chave]} value={item[chave]}>{item.nome} (#{item[chave]})</option>
      ))}
    </>
  );
}

export function ExameForm({ exame, salvando, erro, onSalvar, onCancelar }) {
  const pacientes = useCadastros("pacientes", { ativo: "1" });
  const tipos = useCadastros("tipos-exames", { ativo: "1" });
  const [valores, setValores] = useState(() => ({
    id_paciente: exame?.id_paciente ?? "",
    id_tipo_exame: exame?.id_tipo_exame ?? "",
    status: exame?.status ?? "agendado",
    data_agendamento: exame?.data_agendamento ?? "",
    data_realizacao: exame?.data_realizacao ?? "",
    resultado_resumo: exame?.resultado_resumo ?? ""
  }));
  const realizado = valores.status === "realizado";
  const mensagens = Object.fromEntries((erro?.details ?? []).map(({ campo, mensagem }) => [campo, mensagem]));
  const alterar = (campo) => (evento) => {
    const valor = evento.target.value;
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
  };

  function enviar(evento) {
    evento.preventDefault();
    if (salvando) return;
    const dados = {
      id_paciente: Number(valores.id_paciente),
      id_tipo_exame: Number(valores.id_tipo_exame),
      status: valores.status,
      data_agendamento: valores.data_agendamento || null,
      data_realizacao: realizado ? valores.data_realizacao : null,
      resultado_resumo: realizado ? valores.resultado_resumo.trim() || null : null
    };
    onSalvar(dados);
  }

  const erroCadastro = pacientes.error ?? tipos.error;
  if (erroCadastro) return <Alert tom="perigo">{erroCadastro.message}</Alert>;
  if (pacientes.isPending || tipos.isPending) return <LoadingState texto="Carregando pacientes e tipos de exames..." />;
  if (!exame && (!pacientes.data.length || !tipos.data.length)) {
    return <Alert tom="aviso">O cadastro exige pelo menos um paciente e um tipo de exame ativos.</Alert>;
  }

  return (
    <form onSubmit={enviar} className="grid gap-4">
      {erro && <Alert tom="perigo">{erro.message}</Alert>}
      <fieldset disabled={salvando} className="grid min-w-0 gap-4">
        <Field rotulo="Paciente" obrigatorio erro={mensagens.id_paciente}>
          <Select value={valores.id_paciente} onChange={alterar("id_paciente")} required>
            <OpcoesCadastro itens={pacientes.data} chave="id_paciente" idAtual={exame?.id_paciente} nomeAtual={exame?.paciente} />
          </Select>
        </Field>
        <Field rotulo="Tipo de exame" obrigatorio erro={mensagens.id_tipo_exame}>
          <Select value={valores.id_tipo_exame} onChange={alterar("id_tipo_exame")} required>
            <OpcoesCadastro itens={tipos.data} chave="id_tipo_exame" idAtual={exame?.id_tipo_exame} nomeAtual={exame?.tipo_exame} />
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field rotulo="Status" obrigatorio erro={mensagens.status}>
            <Select value={valores.status} onChange={alterar("status")} required><OpcoesStatus /></Select>
          </Field>
          <Field rotulo="Data de agendamento" erro={mensagens.data_agendamento}>
            <Input type="date" value={valores.data_agendamento} onChange={alterar("data_agendamento")} />
          </Field>
        </div>
        {realizado && (
          <>
            <Field rotulo="Data de realização" obrigatorio erro={mensagens.data_realizacao}>
              <Input type="date" value={valores.data_realizacao} onChange={alterar("data_realizacao")} required />
            </Field>
            <Field rotulo="Resumo do resultado" erro={mensagens.resultado_resumo}>
              <Textarea value={valores.resultado_resumo} onChange={alterar("resultado_resumo")} />
            </Field>
          </>
        )}
        {exame?.status === "realizado" && !realizado && (
          <Alert tom="aviso">Ao salvar este status, a data de realização e o resumo do resultado serão removidos.</Alert>
        )}
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button variante="secundaria" disabled={salvando} onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" carregando={salvando}>Salvar</Button>
      </div>
    </form>
  );
}
