import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { RotaProtegida, RotaAdmin, RotaPaciente } from "@/features/auth/RotasProtegidas";
import { LoginPage } from "@/features/auth/LoginPage";
import { TrocarSenhaPage } from "@/features/auth/TrocarSenhaPage";
import { AcessoPage, AdministracaoPage } from "@/features/auth/AcessoPage";
import { CadastrosExamesPage } from "@/features/cadastros-exames/CadastrosPage";
import { ExamesPage } from "@/features/exames/ExamesPage";
import { EmptyState } from "@/components/ui/States";
import { classesBotao } from "@/components/ui/Button";

function NaoEncontrada() {
  return (
    <EmptyState
      titulo="Página não encontrada"
      descricao="O endereço digitado não existe."
      acao={
        <Link to="/" className={classesBotao({ variante: "secundaria" })}>
          Voltar ao início
        </Link>
      }
    />
  );
}

/**
 * Rotas da aplicação.
 *   /login              público
 *   /trocar-senha       logado (obrigatória enquanto a senha for temporária)
 *   demais              logado, dentro do AppLayout
 *   dentro de <RotaAdmin>: só administrador (a API também confere)
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RotaProtegida />}>
        <Route path="trocar-senha" element={<TrocarSenhaPage />} />
        <Route element={<AppLayout />}>
          <Route index element={<AcessoPage />} />
          <Route element={<RotaAdmin />}>
            <Route path="admin" element={<AdministracaoPage />} />
            <Route path="admin/pacientes" element={<CadastrosExamesPage key="pacientes" tipo="pacientes" />} />
            <Route path="admin/tipos-exames" element={<CadastrosExamesPage key="tipos-exames" tipo="tipos-exames" />} />
            <Route path="admin/exames" element={<ExamesPage />} />
          </Route>
          <Route element={<RotaPaciente />}>
            <Route path="meus-exames" element={<ExamesPage />} />
          </Route>
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}
