import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/AuthContext";
import { api } from "@/lib/api";

function useConsultaExames() {
  const { usuario, ehAdmin } = useAuth();
  return {
    rota: ehAdmin ? "/admin/exames" : "/meus-exames",
    chave: ["exames", usuario.id, usuario.perfil, usuario.paciente_id]
  };
}

export function useExames(busca, status) {
  const { rota, chave } = useConsultaExames();
  const params = new URLSearchParams();
  if (busca) params.set("busca", busca);
  if (status) params.set("status", status);
  return useQuery({
    queryKey: [...chave, "lista", busca, status],
    queryFn: () => api(`${rota}?${params}`).then((r) => r.data),
    staleTime: 0,
    refetchOnWindowFocus: true
  });
}

export function useExame(id) {
  const { rota, chave } = useConsultaExames();
  return useQuery({
    queryKey: [...chave, "detalhe", id],
    queryFn: () => api(`${rota}/${encodeURIComponent(id)}`).then((r) => r.data),
    enabled: Boolean(id),
    gcTime: 0,
    refetchOnWindowFocus: true,
    retry: false
  });
}

export function useSalvarExame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => id
      ? api(`/admin/exames/${encodeURIComponent(id)}`, { method: "PATCH", body: dados })
      : api("/admin/exames", { method: "POST", body: dados }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["exames"] })
  });
}

export function useExcluirExame() {
  const queryClient = useQueryClient();
  const { chave } = useConsultaExames();
  return useMutation({
    mutationFn: (id) => api(`/admin/exames/${encodeURIComponent(id)}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...chave, "lista"] })
  });
}

function useRotaAnexos(idExame) {
  const { rota, chave } = useConsultaExames();
  return {
    rota: `${rota}/${encodeURIComponent(idExame)}/anexos`,
    chave: [...chave, "anexos", idExame]
  };
}

export function useAnexos(idExame) {
  const { rota, chave } = useRotaAnexos(idExame);
  return useQuery({
    queryKey: chave,
    queryFn: () => api(rota).then((r) => r.data),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    retry: false
  });
}

export function useAlterarAnexos(idExame) {
  const queryClient = useQueryClient();
  const { rota, chave } = useRotaAnexos(idExame);
  return useMutation({
    mutationFn: ({ arquivo, idAnexo }) => arquivo
      ? api(rota, { method: "POST", arquivo })
      : api(`${rota}/${encodeURIComponent(idAnexo)}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chave })
  });
}

export function useBaixarAnexo() {
  return useMutation({
    mutationFn: ({ url }) => api(url.slice("/api".length), { respostaBinaria: true }),
    gcTime: 0
  });
}
