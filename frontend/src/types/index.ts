export type PerfilUsuario = 'ADMIN' | 'PROFESSOR' | 'ALUNO';

export const PERFIS_USUARIO: readonly PerfilUsuario[] = ['ADMIN', 'PROFESSOR', 'ALUNO'];

export type SituacaoAcademica = 'APROVADO' | 'REPROVADO' | 'EM_ANDAMENTO';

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
