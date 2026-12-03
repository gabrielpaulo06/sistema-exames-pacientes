import { Link } from "react-router-dom";
import { classesBotao } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert, LoadingState } from "@/components/ui/States";
import { useAuth } from "./AuthContext";
import { useStatusAdmin } from "./api";

export function AcessoPage() {
  const { usuario, ehAdmin } = useAuth();
  return (
    <>
      <PageHeader titulo={`Olá, ${usuario.nome}`} />
      <Link to={ehAdmin ? "/admin/exames" : "/meus-exames"} className={classesBotao()}>
        {ehAdmin ? "Gerenciar exames" : "Meus Exames"}
      </Link>
    </>
  );
}

export function AdministracaoPage() {
  const acesso = useStatusAdmin();
  return (
    <>
      <PageHeader titulo="Administração" />
      {acesso.isPending && <LoadingState texto="Verificando acesso..." />}
      {acesso.isError && <Alert tom="perigo">{acesso.error.message}</Alert>}
      {acesso.isSuccess && <Alert tom="sucesso">Acesso administrativo confirmado.</Alert>}
    </>
  );
}
