import { useSearchParams } from "react-router-dom";
import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert, EmptyState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatarDataCivil } from "@/lib/format";
import { useAuth } from "@/features/auth/AuthContext";
import { useExames } from "./api";
import { ExameModal } from "./ExameModal";
import { OpcoesStatus, StatusExame } from "./StatusExame";

function FiltrosExames({ busca, status, ehAdmin, onFiltrar }) {
  function enviar(evento) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    onFiltrar({ busca: dados.get("busca").trim(), status: dados.get("status") });
  }

  return (
    <form onSubmit={enviar} className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end">
      <Field rotulo={ehAdmin ? "Buscar paciente ou tipo" : "Buscar tipo de exame"}>
        <Input type="search" name="busca" maxLength={120} defaultValue={busca} />
      </Field>
      <Field rotulo="Status">
        <Select name="status" defaultValue={status}>
          <option value="">Todos</option>
          <OpcoesStatus />
        </Select>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variante="secundaria">Filtrar</Button>
        {(busca || status) && <Button variante="fantasma" onClick={() => onFiltrar({})}>Limpar filtros</Button>}
      </div>
    </form>
  );
}

function BotaoDetalhe({ exame, onAbrir }) {
  return (
    <Button tamanho="sm" variante="secundaria" onClick={() => onAbrir(exame.id_exame)}
      aria-label={`Ver detalhes de ${exame.tipo_exame}, exame ${exame.id_exame}`}>
      Ver detalhes
    </Button>
  );
}

function ListaExames({ exames, ehAdmin, onAbrir }) {
  return (
    <>
      <Card className="hidden md:block">
        <Table>
          <thead>
            <tr>
              <Th scope="col">Tipo de exame</Th>
              {ehAdmin && <Th scope="col">Paciente</Th>}
              <Th scope="col">Agendamento</Th>
              <Th scope="col">Realização</Th>
              <Th scope="col">Status</Th>
              <Th scope="col" className="text-right">Ações</Th>
            </tr>
          </thead>
          <tbody>
            {exames.map((exame) => (
              <Tr key={exame.id_exame}>
                <Td className="font-medium [overflow-wrap:anywhere]">{exame.tipo_exame}</Td>
                {ehAdmin && <Td className="[overflow-wrap:anywhere]">{exame.paciente}</Td>}
                <Td className="whitespace-nowrap">{formatarDataCivil(exame.data_agendamento)}</Td>
                <Td className="whitespace-nowrap">{formatarDataCivil(exame.data_realizacao)}</Td>
                <Td><StatusExame valor={exame.status} /></Td>
                <Td className="text-right"><BotaoDetalhe exame={exame} onAbrir={onAbrir} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <ul className="grid gap-3 md:hidden">
        {exames.map((exame) => (
          <li key={exame.id_exame}>
            <Card className="grid gap-4 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <h2 className="font-semibold">{exame.tipo_exame}</h2>
                  {ehAdmin && <p className="text-sm text-texto-suave">{exame.paciente}</p>}
                </div>
                <StatusExame valor={exame.status} />
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-texto-suave">Agendamento</dt><dd>{formatarDataCivil(exame.data_agendamento)}</dd></div>
                <div><dt className="text-texto-suave">Realização</dt><dd>{formatarDataCivil(exame.data_realizacao)}</dd></div>
              </dl>
              <div><BotaoDetalhe exame={exame} onAbrir={onAbrir} /></div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ExamesPage() {
  const { ehAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const busca = params.get("busca") ?? "";
  const status = params.get("status") ?? "";
  const id = params.get("exame");
  const novo = ehAdmin && !id && params.get("novo") === "1";
  const acao = ehAdmin ? params.get("acao") : null;
  const lista = useExames(busca, status);

  function navegar(estado, opcoes) {
    setParams(Object.fromEntries(Object.entries(estado).filter(([, valor]) => valor)), opcoes);
  }

  return (
    <>
      <PageHeader
        titulo={ehAdmin ? "Exames" : "Meus Exames"}
        acoes={ehAdmin && (
          <Button onClick={() => navegar({ busca, status, novo: "1" })}>
            <Plus className="size-4" aria-hidden /> Novo exame
          </Button>
        )}
      />
      <FiltrosExames key={JSON.stringify([busca, status])} busca={busca} status={status}
        ehAdmin={ehAdmin} onFiltrar={navegar} />
      {lista.isPending ? <LoadingState texto="Carregando exames..." /> : lista.isError ? (
        <Alert tom="perigo" acao={<Button variante="fantasma" onClick={() => lista.refetch()}>Tentar de novo</Button>}>
          {lista.error.message}
        </Alert>
      ) : lista.data.length ? (
        <ListaExames exames={lista.data} ehAdmin={ehAdmin} onAbrir={(exame) => navegar({ busca, status, exame })} />
      ) : <EmptyState icone={ClipboardList} titulo="Nenhum exame encontrado" />}
      {(id || novo) && (
        <ExameModal key={id ?? "novo"} id={id} acao={acao} ehAdmin={ehAdmin}
          onAcao={(proximaAcao) => navegar({ busca, status, exame: id, acao: proximaAcao }, { replace: true })}
          onFechar={() => navegar({ busca, status }, { replace: true })} />
      )}
    </>
  );
}
