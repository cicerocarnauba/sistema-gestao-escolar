import { PerfilUsuario } from '../../domain/entities/Usuario';
import { SituacaoAcademica } from '../../domain/entities/Nota';
import { SolicitanteAutenticado } from '../../domain/services/AutorizacaoService';
import { TokenPayload } from '../out';

export type { SolicitanteAutenticado };

// RF01 — Autenticação de Usuário
export interface AutenticarUsuarioInput {
  identificador: string; // e-mail ou matrícula
  senha: string;
}

export interface AutenticarUsuarioOutput {
  token: string;
  usuario: {
    id: string;
    nome: string;
    email: string;
    matricula: string;
    perfil: PerfilUsuario;
  };
}

export interface AutenticarUsuarioPort {
  executar(input: AutenticarUsuarioInput): Promise<AutenticarUsuarioOutput>;
}

// RF02 — Validação de Token JWT
export interface ValidarTokenPort {
  executar(token: string): TokenPayload;
}

// RF03 & RF06 — Cadastro e Listagem de Usuários
export interface CadastrarUsuarioInput {
  nome: string;
  email: string;
  matricula: string;
  senha: string;
  perfil: PerfilUsuario;
}

export interface UsuarioResumoOutput {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: PerfilUsuario;
}

export interface CadastrarUsuarioPort {
  executar(
    input: CadastrarUsuarioInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput>;
}

export interface ListarUsuariosPort {
  executar(
    filtroPerfil: PerfilUsuario | undefined,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput[]>;
}

// RF04, RF06, RF07, RF09 — Criação e Consulta de Turmas
export interface CriarTurmaInput {
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
}

export interface TurmaResumoOutput {
  id: string;
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
  professorNome?: string;
}

export interface CriarTurmaPort {
  executar(
    input: CriarTurmaInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<TurmaResumoOutput>;
}

export interface ConsultarTurmasFiltro {
  solicitanteId: string;
  perfil: PerfilUsuario;
}

export interface ConsultarTurmasPort {
  executar(filtro: ConsultarTurmasFiltro): Promise<TurmaResumoOutput[]>;
}

// RF05 — Matricular Aluno em Turma
export interface MatricularAlunoInput {
  alunoId: string;
  turmaId: string;
}

export interface MatriculaOutput {
  id: string;
  alunoId: string;
  turmaId: string;
  ativa: boolean;
}

export interface MatricularAlunoPort {
  executar(
    input: MatricularAlunoInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<MatriculaOutput>;
}

export interface MatriculaDetalhadaOutput {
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

export interface ListarMatriculasPort {
  executar(solicitante: SolicitanteAutenticado): Promise<MatriculaDetalhadaOutput[]>;
}

// RF07 - Listar Turmas Vinculadas ao Professor e Alunos Vinculados a uma Turma
export interface AlunoTurmaOutput {
  id: string;
  nome: string;
  email: string;
  matricula: string;
}

export interface TurmaProfessorOutput {
  id: string;
  codigo: string;
  disciplina: string;
  periodoLetivo: string;
  professorId: string;
  professorNome?: string;
  alunos: AlunoTurmaOutput[];
  notas: NotaOutput[];
}

export interface ListarTurmasProfessorPort {
  executar(
    professorId: string,
    solicitante: SolicitanteAutenticado,
  ): Promise<TurmaProfessorOutput[]>;
}

// RF08 — Lançar e Editar Notas
export interface LancarNotaInput {
  notaId?: string;
  professorAutenticadoId: string;
  turmaId: string;
  alunoId: string;
  avaliacao: string;
  valor: number;
}

export interface NotaOutput {
  id: string;
  turmaId: string;
  alunoId: string;
  avaliacao: string;
  valor: number;
}

export interface LancarNotaPort {
  executar(
    input: LancarNotaInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<NotaOutput>;
}

// RF10 — Visualizar Boletim Acadêmico
export interface ItemBoletimOutput {
  turmaId: string;
  codigoTurma: string;
  disciplina: string;
  periodoLetivo: string;
  notas: Array<{ id: string; avaliacao: string; valor: number }>;
  media: number | null;
  situacao: SituacaoAcademica;
}

export interface ConsultarBoletimPort {
  executar(
    alunoId: string,
    solicitante: SolicitanteAutenticado,
  ): Promise<ItemBoletimOutput[]>;
}
