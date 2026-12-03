import { Badge } from "@/components/ui/Badge";

const STATUS = {
  agendado: { rotulo: "Agendado", tom: "info" },
  realizado: { rotulo: "Realizado", tom: "sucesso" },
  cancelado: { rotulo: "Cancelado", tom: "neutro" }
};

export function OpcoesStatus() {
  return Object.entries(STATUS).map(([valor, { rotulo }]) => <option key={valor} value={valor}>{rotulo}</option>);
}

export function StatusExame({ valor }) {
  const { rotulo, tom } = STATUS[valor];
  return <Badge tom={tom}>{rotulo}</Badge>;
}
