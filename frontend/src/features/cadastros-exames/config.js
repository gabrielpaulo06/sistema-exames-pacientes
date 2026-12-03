import { formatarDataCivil } from "@/lib/format";

export const CADASTROS_EXAMES = {
  pacientes: {
    titulo: "Pacientes",
    novo: "Novo paciente",
    editar: "Editar paciente",
    chave: "id_paciente",
    campos: [
      { nome: "nome", rotulo: "Nome", maxLength: 120, required: true },
      { nome: "data_nascimento", rotulo: "Data de nascimento", type: "date", required: true },
      { nome: "telefone", rotulo: "Telefone", type: "tel", maxLength: 20 }
    ],
    colunas: [
      { rotulo: "Nascimento", valor: (item) => formatarDataCivil(item.data_nascimento) },
      { rotulo: "Telefone", valor: (item) => item.telefone }
    ]
  },
  "tipos-exames": {
    titulo: "Tipos de exames",
    novo: "Novo tipo de exame",
    editar: "Editar tipo de exame",
    chave: "id_tipo_exame",
    campos: [
      { nome: "nome", rotulo: "Nome", maxLength: 100, required: true },
      { nome: "descricao", rotulo: "Descrição", multiline: true, maxLength: 2000 }
    ],
    colunas: [{ rotulo: "Descrição", valor: (item) => item.descricao }]
  }
};
