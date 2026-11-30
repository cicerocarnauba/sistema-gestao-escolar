import crypto from 'node:crypto';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  CadastrarUsuarioInput,
  CadastrarUsuarioPort,
  ConsultarTurmasFiltro,
  ConsultarTurmasPort,
  LancarNotaInput,
  LancarNotaPort,
  ListarTurmasProfessorPort,
  ListarUsuariosPort,
  NotaOutput,
  SolicitanteAutenticado,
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
import { Nota } from '../domain/entities/Nota';

export { AutenticarUsuarioUseCase } from './AutenticarUsuarioUseCase';
export { ValidarTokenUseCase } from './ValidarTokenUseCase';
export { CriarTurmaUseCase } from './CriarTurmaUseCase';
export { MatricularAlunoUseCase } from './MatricularAluno';
export { ListarMatriculasUseCase } from './ListarMatriculasUseCase';
export { ConsultarBoletimUseCase } from './ConsultarBoletimUseCase';

export class CadastrarUsuarioUseCase implements CadastrarUsuarioPort {
  constructor(
    private readonly usuarioRepo: UsuarioRepoPort,
    private readonly authService: AuthServicePort,
  ) {}

  async executar(
    input: CadastrarUsuarioInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput> {
    validarSolicitante(solicitante, ['ADMIN']);
    const nome = typeof input?.nome === 'string' ? input.nome.trim() : '';
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const matricula = typeof input?.matricula === 'string' ? input.matricula.trim() : '';
    const senha = typeof input?.senha === 'string' ? input.senha : '';
    const perfil = input?.perfil;

    if (!nome || !email || !matricula || !senha) {
      throw new DomainError(
        'Nome, e-mail, documento/matrícula, senha e perfil são obrigatórios.',
        'VALIDATION_ERROR',
      );
    }

    if (!['ALUNO', 'PROFESSOR'].includes(perfil)) {
      throw new DomainError(
        'O cadastro permite somente os perfis ALUNO ou PROFESSOR.',
        'VALIDATION_ERROR',
      );
    }

    if (!email.includes('@')) {
      throw new DomainError('E-mail inválido.', 'VALIDATION_ERROR');
    }

    const existenteEmail = await this.usuarioRepo.buscarPorEmailOuMatricula(email);
    if (existenteEmail) {
      throw new DomainError('Já existe um usuário com este e-mail.', 'CONFLICT');
    }

    const existenteMatricula = await this.usuarioRepo.buscarPorEmailOuMatricula(matricula);
    if (existenteMatricula) {
      throw new DomainError('Já existe um usuário com este documento/matrícula.', 'CONFLICT');
    }

    const senhaHash = await this.authService.gerarHashSenha(senha);
    const usuario = new Usuario({
      id: crypto.randomUUID(),
      nome,
      email,
      matricula,
      senhaHash,
      perfil,
    });

    await this.usuarioRepo.salvar(usuario);

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      matricula: usuario.matricula,
      perfil: usuario.perfil,
    };
  }
}

export class ListarUsuariosUseCase implements ListarUsuariosPort {
  constructor(private readonly usuarioRepo: UsuarioRepoPort) {}

  async executar(
    filtroPerfil: PerfilUsuario | undefined,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput[]> {
    validarSolicitante(solicitante, ['ADMIN']);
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
    const autenticado = validarSolicitante(
      filtro ? { id: filtro.solicitanteId, perfil: filtro.perfil } : null,
      ['ADMIN', 'PROFESSOR', 'ALUNO'],
    );
    let turmas: Turma[] = [];

    if (autenticado.perfil === 'ADMIN') {
      turmas = await this.turmaRepo.listarTodas();
    } else if (autenticado.perfil === 'PROFESSOR') {
      turmas = await this.turmaRepo.listarPorProfessor(autenticado.id);
    } else if (autenticado.perfil === 'ALUNO') {
      turmas = await this.turmaRepo.listarPorAlunoMatriculado(autenticado.id);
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
    private readonly notaRepo: NotaRepoPort,
  ) {}

  async executar(
    professorId: string,
    solicitante: SolicitanteAutenticado,
  ): Promise<TurmaProfessorOutput[]> {
    const autenticado = validarSolicitante(solicitante, ['PROFESSOR']);
    const professorIdLimpo = typeof professorId === 'string' ? professorId.trim() : '';
    if (!professorIdLimpo || professorIdLimpo !== autenticado.id) {
      throw new DomainError(
        'Acesso negado às turmas de outro professor (RF02).',
        'FORBIDDEN',
      );
    }

    const turmas = await this.turmaRepo.listarPorProfessor(autenticado.id);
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
        const [matriculas, notas] = await Promise.all([
          this.matriculaRepo.listarPorTurma(turma.id),
          this.notaRepo.listarPorTurma(turma.id),
        ]);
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
          notas: notas.map((nota) => ({
            id: nota.id,
            turmaId: nota.turmaId,
            alunoId: nota.alunoId,
            avaliacao: nota.avaliacao,
            valor: nota.valor,
          })),
        };
      }),
    );
  }
}

export class LancarNotaUseCase implements LancarNotaPort {
  constructor(
    private readonly notaRepo: NotaRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly matriculaRepo: MatriculaRepoPort,
  ) {}

  async executar(
    input: LancarNotaInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<NotaOutput> {
    const autenticado = validarSolicitante(solicitante, ['PROFESSOR']);
    const professorInformado = typeof input?.professorAutenticadoId === 'string'
      ? input.professorAutenticadoId.trim()
      : '';
    if (professorInformado && professorInformado !== autenticado.id) {
      throw new DomainError(
        'Apenas o professor titular da turma pode lançar ou editar notas (RN02).',
        'FORBIDDEN',
      );
    }

    const professorId = autenticado.id;
    const turmaId = typeof input?.turmaId === 'string' ? input.turmaId.trim() : '';
    const alunoId = typeof input?.alunoId === 'string' ? input.alunoId.trim() : '';
    const avaliacao = typeof input?.avaliacao === 'string' ? input.avaliacao.trim() : '';
    const valor = typeof input?.valor === 'number' ? input.valor : Number.NaN;

    if (!turmaId || !alunoId) {
      throw new DomainError(
        'Professor, turma e aluno são obrigatórios para lançar uma nota.',
        'VALIDATION_ERROR',
      );
    }

    const turma = await this.turmaRepo.buscarPorId(turmaId);
    if (!turma) {
      throw new DomainError('Turma não encontrada.', 'NOT_FOUND');
    }

    if (!turma.pertenceAoProfessor(professorId)) {
      throw new DomainError(
        'Apenas o professor titular da turma pode lançar ou editar notas (RN02).',
        'FORBIDDEN',
      );
    }

    const matricula = await this.matriculaRepo.buscarPorAlunoETurma(alunoId, turmaId);
    if (!matricula || !matricula.ativa) {
      throw new DomainError(
        'O aluno precisa possuir matrícula ativa na turma (RN04).',
        'VALIDATION_ERROR',
      );
    }

    if (input.notaId) {
      const notaAtual = await this.notaRepo.buscarPorId(input.notaId);
      if (!notaAtual) {
        throw new DomainError('Nota não encontrada.', 'NOT_FOUND');
      }

      if (notaAtual.turmaId !== turmaId || notaAtual.alunoId !== alunoId) {
        throw new DomainError(
          'A turma e o aluno não correspondem à nota informada.',
          'VALIDATION_ERROR',
        );
      }

      const notaAtualizada = new Nota({
        id: notaAtual.id,
        alunoId: notaAtual.alunoId,
        turmaId: notaAtual.turmaId,
        avaliacao: avaliacao || notaAtual.avaliacao,
        valor,
      });
      await this.notaRepo.atualizar(notaAtualizada);
      return this.mapearNota(notaAtualizada);
    }

    const novaNota = new Nota({
      id: crypto.randomUUID(),
      alunoId,
      turmaId,
      avaliacao,
      valor,
    });
    await this.notaRepo.salvar(novaNota);
    return this.mapearNota(novaNota);
  }

  private mapearNota(nota: Nota): NotaOutput {
    return {
      id: nota.id,
      turmaId: nota.turmaId,
      alunoId: nota.alunoId,
      avaliacao: nota.avaliacao,
      valor: nota.valor,
    };
  }
}


