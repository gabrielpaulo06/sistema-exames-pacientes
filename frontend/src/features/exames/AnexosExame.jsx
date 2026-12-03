import { useId, useState } from "react";
import { Download, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Alert, LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { formatarDataCivil } from "@/lib/format";
import { useAlterarAnexos, useAnexos, useBaixarAnexo } from "./api";

const LIMITE_PDF = 5 * 1024 * 1024;

function baixarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AnexosExame({ idExame, ehAdmin }) {
  const tituloId = useId();
  const lista = useAnexos(idExame);
  const alterar = useAlterarAnexos(idExame);
  const download = useBaixarAnexo();
  const toast = useToast();
  const [erroArquivo, setErroArquivo] = useState("");
  const [selecionado, setSelecionado] = useState(null);

  function enviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const arquivo = formulario.elements.arquivo.files[0];
    alterar.reset();
    if (!arquivo?.size || !/\.pdf$/i.test(arquivo.name) || arquivo.type !== "application/pdf") {
      setErroArquivo("Selecione um arquivo PDF válido.");
      return;
    }
    if (arquivo.size > LIMITE_PDF) {
      setErroArquivo("O PDF deve ter até 5 MB.");
      return;
    }
    setErroArquivo("");
    alterar.mutate({ arquivo }, {
      onSuccess: ({ message }) => {
        formulario.reset();
        toast.sucesso(message);
      }
    });
  }

  function excluir() {
    alterar.mutate({ idAnexo: selecionado.id_anexo_exame }, {
      onSuccess: ({ message }) => {
        setSelecionado(null);
        toast.sucesso(message);
      }
    });
  }

  function baixar(anexo) {
    download.mutate(anexo, {
      onSuccess: (blob) => {
        baixarArquivo(blob, anexo.nome_arquivo);
        download.reset();
      },
      onError: (erro) => toast.erro(erro.message)
    });
  }

  return (
    <section aria-labelledby={tituloId} className="grid gap-3 border-t border-borda pt-4">
      <h3 id={tituloId} className="font-medium">Anexos PDF</h3>
      {lista.isPending ? <LoadingState texto="Carregando anexos..." /> : lista.isError ? (
        <Alert tom="perigo" acao={<Button variante="fantasma" onClick={() => lista.refetch()}>Tentar de novo</Button>}>
          {lista.error.message}
        </Alert>
      ) : lista.data.length ? (
        <ul className="divide-y divide-borda rounded-lg border border-borda">
          {lista.data.map((anexo) => (
            <li key={anexo.id_anexo_exame} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-2">
                <FileText className="mt-0.5 size-4 shrink-0 text-primaria" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-medium [overflow-wrap:anywhere]">{anexo.nome_arquivo}</p>
                  <p className="text-xs text-texto-suave">{formatarDataCivil(anexo.data_cadastro)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button tamanho="sm" variante="secundaria" onClick={() => baixar(anexo)} disabled={download.isPending}
                  carregando={download.isPending && download.variables?.id_anexo_exame === anexo.id_anexo_exame}
                  aria-label={`Baixar ${anexo.nome_arquivo}`}>
                  <Download className="size-4" aria-hidden /> Baixar
                </Button>
                {ehAdmin && (
                  <Button tamanho="sm" variante="perigo-fantasma" disabled={alterar.isPending}
                    onClick={() => { alterar.reset(); setSelecionado(anexo); }}
                    aria-label={`Excluir ${anexo.nome_arquivo}`}>
                    <Trash2 className="size-4" aria-hidden /> Excluir
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-texto-suave">Nenhum PDF anexado a este exame.</p>}
      {ehAdmin && selecionado ? (
        <Alert tom="aviso" titulo="Excluir anexo?">
          <p className="[overflow-wrap:anywhere]">{selecionado.nome_arquivo} será removido definitivamente.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button tamanho="sm" variante="secundaria" disabled={alterar.isPending}
              onClick={() => { alterar.reset(); setSelecionado(null); }}>Cancelar</Button>
            <Button tamanho="sm" variante="perigo" carregando={alterar.isPending} onClick={excluir}>Confirmar exclusão</Button>
          </div>
        </Alert>
      ) : ehAdmin && (
        <form onSubmit={enviar} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <Field rotulo="Selecionar PDF" dica="Um arquivo por envio, até 5 MB." erro={erroArquivo}>
            <Input name="arquivo" type="file" accept="application/pdf,.pdf" disabled={alterar.isPending}
              onChange={() => { setErroArquivo(""); alterar.reset(); }}
              className="min-w-0 py-1.5 text-sm file:mr-2 file:rounded file:border-0 file:bg-primaria-suave file:px-2 file:py-0.5 file:text-primaria enabled:file:cursor-pointer" />
          </Field>
          <div><Button type="submit" carregando={alterar.isPending}>Anexar PDF</Button></div>
        </form>
      )}
      {alterar.isError && <Alert tom="perigo">{alterar.error.message}</Alert>}
    </section>
  );
}
