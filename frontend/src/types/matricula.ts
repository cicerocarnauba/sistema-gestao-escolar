export interface AlunoResumo {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: 'ALUNO';
  ativo: boolean;
}

export interface TurmaResumo {
  id: string;
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
  professorNome: string;
  status: 'ATIVA' | 'ENCERRADA';
}

export interface MatricularAlunoRequest {
  alunoId: string;
  turmaId: string;
}

export interface Matricula {
  id: string;
  alunoId: string;
  alunoNome: string;
  alunoMatricula: string;
  turmaId: string;
  turmaCodigo: string;
  turmaDisciplina: string;
  periodoLetivo: string;
  professorNome: string;
  status: 'ATIVA' | 'CANCELADA';
  criadoEm: string;
}
