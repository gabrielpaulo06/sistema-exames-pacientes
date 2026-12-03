import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Alert, LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { formatarDataCivil } from "@/lib/format";
import { useExame, useExcluirExame, useSalvarExame } from "./api";
import { ExameForm } from "./ExameForm";
import { StatusExame } from "./StatusExame";
import { AnexosExame } from "./AnexosExame";

function ExameDetalhe({ exame }) {
  const campos = [
    ["Tipo de exame", exame.tipo_exame],
    ["Paciente", exame.paciente],
    ["Agendamento", formatarDataCivil(exame.data_agendamento)],
    ["Realização", formatarDataCivil(exame.data_realizacao)]
  ];

  return (
    <div className="grid gap-5">
      <dl className="grid gap-3 sm:grid-cols-2">
        {campos.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt className="text-sm text-texto-suave">{rotulo}</dt>
            <dd className="font-medium [overflow-wrap:anywhere]">{valor}</dd>
          </div>
        ))}
        <div><dt className="mb-1 text-sm text-texto-suave">Status</dt><dd><StatusExame valor={exame.status} /></dd></div>
      </dl>
      <section>
        <h3 className="mb-1 font-medium">Resumo do resultado</h3>
        <p className="whitespace-pre-wrap text-sm text-texto-suave [overflow-wrap:anywhere]">
          {exame.resultado_resumo || "Nenhum resultado registrado."}
        </p>
      </section>
    </div>
  );
}

export function ExameModal({ id, acao, ehAdmin, onAcao, onFechar }) {
  const detalhe = useExame(id);
  const salvar = useSalvarExame();
  const excluir = useExcluirExame();
  const toast = useToast();
  const editando = ehAdmin && acao === "editar";
  const excluindo = ehAdmin && acao === "excluir";
  const alterando = salvar.isPending || excluir.isPending;
  const exame = detalhe.data;
  const mostrandoDetalhe = id && detalhe.isSuccess && !editando && !excluindo;

  function fechar() {
    if (!alterando) onFechar();
  }

  function mudarAcao(proximaAcao) {
    salvar.reset();
    excluir.reset();
    onAcao(proximaAcao);
  }

  function salvarExame(dados) {
    salvar.mutate({ id, dados }, {
      onSuccess: ({ message }) => {
        toast.sucesso(message);
        if (id) mudarAcao(null);
        else onFechar();
      }
    });
  }

  function excluirExame() {
    excluir.mutate(id, {
      onSuccess: ({ message }) => {
        toast.sucesso(message);
        onFechar();
      }
    });
  }

  let titulo = "Detalhes do exame";
  if (!id) titulo = "Novo exame";
  else if (editando) titulo = "Editar exame";
  else if (excluindo) titulo = "Excluir exame";

  return (
    <Modal aberto titulo={titulo} onFechar={fechar} rodape={mostrandoDetalhe && (
      <>
        <Button variante="secundaria" onClick={fechar}>Fechar</Button>
        {ehAdmin && <Button variante="secundaria" onClick={() => mudarAcao("editar")}>Editar</Button>}
        {ehAdmin && <Button variante="perigo" onClick={() => mudarAcao("excluir")}>Excluir</Button>}
      </>
    )}>
      {id && detalhe.isPending && <LoadingState texto="Carregando exame..." />}
      {id && detalhe.isError && (
        <Alert tom="perigo" acao={detalhe.error.status !== 404 &&
          <Button variante="fantasma" onClick={() => detalhe.refetch()}>Tentar de novo</Button>}>
          {detalhe.error.message}
        </Alert>
      )}
      {mostrandoDetalhe && (
        <div className="grid gap-5">
          <ExameDetalhe exame={exame} />
          <AnexosExame idExame={exame.id_exame} ehAdmin={ehAdmin} />
        </div>
      )}
      {(!id || (editando && detalhe.isSuccess)) && (
        <ExameForm exame={exame} salvando={salvar.isPending} erro={salvar.error}
          onSalvar={salvarExame} onCancelar={id ? () => mudarAcao(null) : fechar} />
      )}
      {excluindo && detalhe.isSuccess && (
        <div className="grid gap-4">
          <p className="text-sm text-texto-suave [overflow-wrap:anywhere]">
            Excluir o exame de {exame.tipo_exame} de {exame.paciente}? A exclusão é definitiva e também remove os anexos associados.
          </p>
          {excluir.isError && <Alert tom="perigo">{excluir.error.message}</Alert>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variante="secundaria" disabled={alterando} onClick={() => mudarAcao(null)}>Cancelar</Button>
            <Button variante="perigo" carregando={excluir.isPending} onClick={excluirExame}>Excluir exame</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
