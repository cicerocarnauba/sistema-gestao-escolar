export interface MatricularAlunoRequest {
  alunoId: string;
  turmaId: string;
}

export interface MatriculaOutput {
  id: string;
  alunoId: string;
  turmaId: string;
  ativa: boolean;
}

export interface MatriculaDetalhada {
  id: string;
  alunoId: string;
  alunoNome: string;
  alunoMatricula: string;
  turmaId: string;
  turmaCodigo: string;
  turmaDisciplina: string;
  periodoLetivo: string;
  professorNome: string;
  ativa: boolean;
  criadaEm: string;
}
