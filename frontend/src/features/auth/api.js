import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useStatusAdmin() {
  return useQuery({
    queryKey: ["admin", "status"],
    queryFn: () => api("/admin/status"),
    retry: false
  });
}
