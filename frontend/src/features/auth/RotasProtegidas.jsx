import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "./AuthContext";
import { PERFIS } from "@/lib/perfis";

function TelaCarregando() {
  return (
    <div className="flex min-h-dvh items-center justify-center gap-2 text-texto-suave">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      Carregando...
    </div>
  );
}

/**
 * Só deixa passar quem está logado. Sem login → /login (e volta para onde estava depois).
 * Com senha temporária → obrigatoriamente /trocar-senha.
 */
export function RotaProtegida() {
  const { usuario, carregando } = useAuth();
  const local = useLocation();

  if (carregando) return <TelaCarregando />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local }} />;
  if (usuario.trocar_senha && local.pathname !== "/trocar-senha") return <Navigate to="/trocar-senha" replace />;
  return <Outlet />;
}

// O servidor confere novamente o perfil ao receber a requisição.
export function RotaAdmin() {
  const { ehAdmin } = useAuth();
  return ehAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

export function RotaPaciente() {
  const { usuario } = useAuth();
  return usuario.perfil === PERFIS.USUARIO ? <Outlet /> : <Navigate to="/" replace />;
}
