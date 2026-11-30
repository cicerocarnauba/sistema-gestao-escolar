export type PerfilUsuario = 'ADMIN' | 'PROFESSOR' | 'ALUNO';

export const PERFIS_USUARIO: readonly PerfilUsuario[] = ['ADMIN', 'PROFESSOR', 'ALUNO'];

export type SituacaoAcademica = 'APROVADO' | 'REPROVADO' | 'EM_ANDAMENTO';

export const ROTULO_PERFIL: Record<PerfilUsuario, string> = {
  ADMIN: 'Administrador',
  PROFESSOR: 'Professor',
  ALUNO: 'Aluno',
};

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: PerfilUsuario;
}

export interface TokenJwtPayload {
  sub: string;
  email: string;
  perfil: PerfilUsuario;
  exp?: number;
}

export interface EstadoRotaProtegida {
  from?: string;
  acessoNegado?: boolean;
  rotaTentada?: string;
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

export interface AlunoMatriculado {
  id: string;
  nome: string;
  email?: string;
  matricula: string;
  matriculaId?: string;
  ativa?: boolean;
}

export interface Nota {
  id: string;
  turmaId: string;
  alunoId: string;
  avaliacao: string;
  valor: number;
}

export interface NotaBoletim {
  id: string;
  avaliacao: string;
  valor: number;
}

export interface TurmaProfessor extends TurmaResumo {
  alunos?: AlunoMatriculado[];
  notas?: Nota[];
}

export interface LancarNotaPayload {
  turmaId: string;
  alunoId: string;
  avaliacao: string;
  valor: number;
}

export interface EditarNotaPayload {
  turmaId: string;
  alunoId: string;
  avaliacao: string;
  valor: number;
}

export interface ResumoBoletimAluno {
  media: number | null;
  situacao: SituacaoAcademica;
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
