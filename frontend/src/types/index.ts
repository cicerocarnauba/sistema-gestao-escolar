export type PerfilUsuario = 'ADMIN' | 'PROFESSOR' | 'ALUNO';

export type SituacaoAcademica = 'APROVADO' | 'REPROVADO' | 'EM_ANDAMENTO';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: PerfilUsuario;
}

export interface RespostaLogin {
  token: string;
  usuario: UsuarioAutenticado;
}

export interface UsuarioResumo {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: PerfilUsuario;
}

export interface CriarTurmaPayload {
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
}

export interface TurmaResumo {
  id: string;
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
  professorNome?: string;
}

export interface NotaBoletim {
  id: string;
  avaliacao: string;
  valor: number;
}

export interface ItemBoletim {
  turmaId: string;
  codigoTurma: string;
  disciplina: string;
  periodoLetivo: string;
  notas: NotaBoletim[];
  media: number | null;
  situacao: SituacaoAcademica;
}

export interface AlunoTurma {
  id: string;
  nome: string;
  email: string;
  matricula: string;
}

export interface TurmaProfessor extends TurmaResumo {
  alunos: AlunoTurma[];
}

