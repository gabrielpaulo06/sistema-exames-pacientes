import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert, EmptyState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { useCadastro, useCadastros, useSalvarCadastro } from "./api";
import { CadastroForm } from "./CadastroForm";
import { CADASTROS_EXAMES } from "./config";

const FORM_ID = "form-cadastro-exames";

function Filtros({ busca, ativo, onAplicar }) {
  function enviar(evento) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    onAplicar({ busca: dados.get("busca").trim(), ativo: dados.get("ativo") });
  }

  return (
    <form className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end" onSubmit={enviar}>
      <Field rotulo="Buscar por nome">
        <Input name="busca" type="search" maxLength={120} defaultValue={busca} />
      </Field>
      <Field rotulo="Situação">
        <Select name="ativo" defaultValue={ativo}>
          <option value="">Todas</option>
          <option value="1">Ativos</option>
          <option value="0">Inativos</option>
        </Select>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variante="secundaria">Filtrar</Button>
        {(busca || ativo) && <Button variante="fantasma" onClick={() => onAplicar({})}>Limpar filtros</Button>}
      </div>
    </form>
  );
}

function Situacao({ ativo }) {
  return <Badge tom={ativo ? "sucesso" : "neutro"}>{ativo ? "Ativo" : "Inativo"}</Badge>;
}

function Acoes({ item, onEditar, onAlternar }) {
  return (
    <div className="flex flex-wrap gap-2 md:justify-end">
      <Button variante="secundaria" tamanho="sm" onClick={onEditar}>Editar</Button>
      <Button variante="fantasma" tamanho="sm" onClick={() => onAlternar(item)}>
        {item.ativo ? "Desativar" : "Reativar"}
      </Button>
    </div>
  );
}

function Lista({ itens, config, onEditar, onAlternar }) {
  return (
    <>
      <Card className="hidden md:block">
        <Table>
          <thead>
            <tr>
              <Th scope="col">Nome</Th>
              {config.colunas.map(({ rotulo }) => <Th key={rotulo} scope="col">{rotulo}</Th>)}
              <Th scope="col">Situação</Th>
              <Th scope="col" className="text-right">Ações</Th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item) => (
              <Tr key={item[config.chave]}>
                <Td className="break-words font-medium">{item.nome}</Td>
                {config.colunas.map(({ rotulo, valor }) => (
                  <Td key={rotulo} className="max-w-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{valor(item) || "—"}</Td>
                ))}
                <Td><Situacao ativo={item.ativo} /></Td>
                <Td><Acoes item={item} onEditar={() => onEditar(item[config.chave])} onAlternar={onAlternar} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <ul className="grid gap-3 md:hidden">
        {itens.map((item) => (
          <li key={item[config.chave]}>
            <Card className="flex flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="min-w-0 font-semibold [overflow-wrap:anywhere]">{item.nome}</h2>
                <Situacao ativo={item.ativo} />
              </div>
              <dl className="grid gap-2 text-sm">
                {config.colunas.map(({ rotulo, valor }) => (
                  <div key={rotulo}>
                    <dt className="text-texto-suave">{rotulo}</dt>
                    <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{valor(item) || "—"}</dd>
                  </div>
                ))}
              </dl>
              <Acoes item={item} onEditar={() => onEditar(item[config.chave])} onAlternar={onAlternar} />
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

function ModalEdicao({ tipo, config, id, onFechar }) {
  const detalhe = useCadastro(tipo, id);
  const salvar = useSalvarCadastro(tipo);
  const toast = useToast();
  const pronto = !id || detalhe.isSuccess;

  function fechar() {
    if (!salvar.isPending) onFechar();
  }

  function enviar(dados) {
    salvar.mutate({ id, dados }, {
      onSuccess: ({ message }) => {
        toast.sucesso(message);
        onFechar();
      }
    });
  }

  return (
    <Modal
      aberto
      onFechar={fechar}
      titulo={id ? config.editar : config.novo}
      rodape={
        <>
          <Button variante="secundaria" onClick={fechar} disabled={salvar.isPending}>Cancelar</Button>
          {pronto && <Button type="submit" form={FORM_ID} carregando={salvar.isPending}>Salvar</Button>}
        </>
      }
    >
      {id && detalhe.isPending && <LoadingState texto="Carregando cadastro..." />}
      {id && detalhe.isError && <Alert tom="perigo">{detalhe.error.message}</Alert>}
      {pronto && (
        <CadastroForm formId={FORM_ID} campos={config.campos} item={detalhe.data} erro={salvar.error}
          salvando={salvar.isPending} onSalvar={enviar} />
      )}
    </Modal>
  );
}

function ModalSituacao({ tipo, id, item, onFechar }) {
  const salvar = useSalvarCadastro(tipo);
  const toast = useToast();
  const acao = item.ativo ? "Desativar" : "Reativar";
  const descricao = item.ativo && item.user_id
    ? "A conta vinculada ficará sem acesso enquanto o paciente estiver inativo. Os exames serão preservados."
    : "Os vínculos e registros existentes serão preservados.";

  function confirmar() {
    salvar.mutate({ id, dados: { ativo: !item.ativo } }, {
      onSuccess: () => {
        toast.sucesso(item.ativo ? "Cadastro desativado." : "Cadastro reativado.");
        onFechar();
      }
    });
  }

  function fechar() {
    if (!salvar.isPending) onFechar();
  }

  return (
    <Modal aberto onFechar={fechar} titulo={`${acao} ${item.nome}?`} descricao={descricao}
      rodape={
        <>
          <Button variante="secundaria" onClick={fechar} disabled={salvar.isPending}>Cancelar</Button>
          <Button onClick={confirmar} carregando={salvar.isPending}>{acao}</Button>
        </>
      }
    >
      {salvar.isError && <Alert tom="perigo">{salvar.error.message}</Alert>}
    </Modal>
  );
}

export function CadastrosExamesPage({ tipo }) {
  const config = CADASTROS_EXAMES[tipo];
  const [params, setParams] = useSearchParams();
  const [itemSituacao, setItemSituacao] = useState(null);
  const busca = params.get("busca") ?? "";
  const ativo = params.get("ativo") ?? "";
  const id = params.get("item");
  const novo = params.get("novo") === "1";
  const lista = useCadastros(tipo, { busca, ativo });

  function navegar(estado) {
    setParams(Object.fromEntries(Object.entries(estado).filter(([, valor]) => valor)));
  }

  const fecharEdicao = () => navegar({ busca, ativo });

  return (
    <>
      <PageHeader titulo={config.titulo}
        acoes={<Button onClick={() => navegar({ busca, ativo, novo: "1" })}><Plus className="size-4" aria-hidden />{config.novo}</Button>} />
      <Filtros key={JSON.stringify([busca, ativo])} busca={busca} ativo={ativo} onAplicar={navegar} />
      {lista.isPending ? <LoadingState /> : lista.isError ? (
        <Alert tom="perigo" acao={<Button variante="fantasma" onClick={() => lista.refetch()}>Tentar de novo</Button>}>
          {lista.error.message}
        </Alert>
      ) : lista.data.length ? (
        <Lista itens={lista.data} config={config}
          onEditar={(item) => navegar({ busca, ativo, item })} onAlternar={setItemSituacao} />
      ) : <EmptyState titulo="Nenhum registro encontrado" />}
      {(id || novo) && <ModalEdicao key={id ?? "novo"} tipo={tipo} config={config} id={id} onFechar={fecharEdicao} />}
      {itemSituacao && <ModalSituacao tipo={tipo} id={itemSituacao[config.chave]} item={itemSituacao}
        onFechar={() => setItemSituacao(null)} />}
    </>
  );
}
