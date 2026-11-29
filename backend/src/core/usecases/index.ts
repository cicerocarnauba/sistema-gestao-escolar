import { DomainError } from '../domain/errors/DomainError';
import {
  CadastrarUsuarioInput,
  CadastrarUsuarioPort,
  ConsultarBoletimPort,
  ConsultarTurmasFiltro,
  ConsultarTurmasPort,
  ItemBoletimOutput,
  LancarNotaInput,
  LancarNotaPort,
  ListarTurmasProfessorPort,
  ListarUsuariosPort,
  MatriculaOutput,
  MatricularAlunoInput,
  MatricularAlunoPort,
  NotaOutput,
  TurmaProfessorOutput,
  TurmaResumoOutput,
  UsuarioResumoOutput,
} from '../ports/in';
import {
  AuthServicePort,
  MatriculaRepoPort,
  NotaRepoPort,
  TurmaRepoPort,
  UsuarioRepoPort,
} from '../ports/out';
import { PerfilUsuario, Usuario } from '../domain/entities/Usuario';
import { Turma } from '../domain/entities/Turma';

export { AutenticarUsuarioUseCase } from './AutenticarUsuarioUseCase';
export { ValidarTokenUseCase } from './ValidarTokenUseCase';
export { CriarTurmaUseCase } from './CriarTurmaUseCase';

export class CadastrarUsuarioUseCase implements CadastrarUsuarioPort {
  constructor(
    private readonly usuarioRepo: UsuarioRepoPort,
    private readonly authService: AuthServicePort,
  ) {}

  async executar(_input: CadastrarUsuarioInput): Promise<UsuarioResumoOutput> {
    void this.usuarioRepo;
    void this.authService;
    throw new DomainError('RF03 (CadastrarUsuarioUseCase) pendente de implementação (#15).', 'NOT_IMPLEMENTED');
  }
}

export class ListarUsuariosUseCase implements ListarUsuariosPort {
  constructor(private readonly usuarioRepo: UsuarioRepoPort) {}

  async executar(filtroPerfil?: PerfilUsuario): Promise<UsuarioResumoOutput[]> {
    const perfisValidos: PerfilUsuario[] = ['ADMIN', 'PROFESSOR', 'ALUNO'];
    if (filtroPerfil !== undefined && !perfisValidos.includes(filtroPerfil)) {
      throw new DomainError('Filtro de perfil inválido.', 'VALIDATION_ERROR');
    }

    const usuarios = await this.usuarioRepo.listar(filtroPerfil);
    return usuarios.map((u) => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      matricula: u.matricula,
      perfil: u.perfil,
    }));
  }
}

export class ConsultarTurmasUseCase implements ConsultarTurmasPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly usuarioRepo?: UsuarioRepoPort,
  ) {}

  async executar(filtro: ConsultarTurmasFiltro): Promise<TurmaResumoOutput[]> {
    let turmas: Turma[] = [];

    if (filtro.perfil === 'ADMIN') {
      turmas = await this.turmaRepo.listarTodas();
    } else if (filtro.perfil === 'PROFESSOR') {
      turmas = await this.turmaRepo.listarPorProfessor(filtro.solicitanteId);
    } else {
      turmas = await this.turmaRepo.listarPorAlunoMatriculado(filtro.solicitanteId);
    }

    const nomesProfessores = new Map<string, string>();
    if (this.usuarioRepo) {
      const professores = await this.usuarioRepo.listar('PROFESSOR');
      for (const prof of professores) {
        nomesProfessores.set(prof.id, prof.nome);
      }
    }

    return turmas.map((turma) => ({
        id: turma.id,
        codigo: turma.codigo,
        disciplina: turma.disciplina,
        periodoLetivo: turma.periodoLetivo,
        professorId: turma.professorId,
        professorNome: nomesProfessores.get(turma.professorId),
      }));
  }
}

/**
 * RF07 — Lista as turmas em que o professor autenticado é responsável,
 * incluindo somente os alunos com matrícula ativa em cada turma.
 */
export class ListarTurmasProfessorUseCase implements ListarTurmasProfessorPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly matriculaRepo: MatriculaRepoPort,
    private readonly usuarioRepo: UsuarioRepoPort,
  ) {}

  async executar(professorId: string): Promise<TurmaProfessorOutput[]> {
    const turmas = await this.turmaRepo.listarPorProfessor(professorId);
    const professores = await this.usuarioRepo.listar('PROFESSOR');
    const alunos = await this.usuarioRepo.listar('ALUNO');

    const nomesProfessores = new Map(
      professores.map((professor) => [professor.id, professor.nome]),
    );
    const alunosPorId = new Map(
      alunos.map((aluno) => [aluno.id, aluno]),
    );

    return Promise.all(
      turmas.map(async (turma) => {
        const matriculas = await this.matriculaRepo.listarPorTurma(turma.id);
        const alunosMatriculados = matriculas
          .filter((matricula) => matricula.ativa)
          .map((matricula) => alunosPorId.get(matricula.alunoId))
          .filter((aluno): aluno is Usuario => aluno !== undefined)
          .map((aluno) => ({
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            matricula: aluno.matricula,
          }));

        return {
          id: turma.id,
          codigo: turma.codigo,
          disciplina: turma.disciplina,
          periodoLetivo: turma.periodoLetivo,
          professorId: turma.professorId,
          professorNome: nomesProfessores.get(turma.professorId),
          alunos: alunosMatriculados,
        };
      }),
    );
  }
}

export class MatricularAlunoUseCase implements MatricularAlunoPort {
  constructor(
    private readonly matriculaRepo: MatriculaRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly usuarioRepo: UsuarioRepoPort,
  ) {}

  async executar(_input: MatricularAlunoInput): Promise<MatriculaOutput> {
    void this.matriculaRepo;
    void this.turmaRepo;
    void this.usuarioRepo;
    throw new DomainError('RF05 (MatricularAlunoUseCase) pendente de implementação (#17).', 'NOT_IMPLEMENTED');
  }
}

export class LancarNotaUseCase implements LancarNotaPort {
  constructor(
    private readonly notaRepo: NotaRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly matriculaRepo: MatriculaRepoPort,
  ) {}

  async executar(_input: LancarNotaInput): Promise<NotaOutput> {
    void this.notaRepo;
    void this.turmaRepo;
    void this.matriculaRepo;
    throw new DomainError('RF08 (LancarNotaUseCase) pendente de implementação (#18).', 'NOT_IMPLEMENTED');
  }
}

export class ConsultarBoletimUseCase implements ConsultarBoletimPort {
  constructor(
    private readonly matriculaRepo: MatriculaRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly notaRepo: NotaRepoPort,
  ) {}

  async executar(_alunoId: string): Promise<ItemBoletimOutput[]> {
    void this.matriculaRepo;
    void this.turmaRepo;
    void this.notaRepo;
    throw new DomainError('RF10 (ConsultarBoletimUseCase) pendente de implementação (#19).', 'NOT_IMPLEMENTED');
  }
}
