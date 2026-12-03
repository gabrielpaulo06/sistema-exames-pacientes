import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

const rota = (tipo) => `/admin/${tipo}`;
const chave = (tipo) => ["cadastros-exames", tipo];

export function useCadastros(tipo, filtros) {
  const params = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor));
  return useQuery({
    queryKey: [...chave(tipo), "lista", Object.fromEntries(params)],
    queryFn: () => api(`${rota(tipo)}?${params}`).then((r) => r.data)
  });
}

export function useCadastro(tipo, id) {
  return useQuery({
    queryKey: [...chave(tipo), "detalhe", id],
    queryFn: () => api(`${rota(tipo)}/${encodeURIComponent(id)}`).then((r) => r.data),
    enabled: Boolean(id)
  });
}

export function useSalvarCadastro(tipo) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }) => id
      ? api(`${rota(tipo)}/${encodeURIComponent(id)}`, { method: "PATCH", body: dados })
      : api(rota(tipo), { method: "POST", body: dados }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chave(tipo) })
  });
}
