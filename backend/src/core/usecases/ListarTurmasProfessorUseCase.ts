import { Usuario } from '../domain/entities/Usuario';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import { ListarTurmasProfessorPort, SolicitanteAutenticado, TurmaProfessorOutput } from '../ports/in';
import { MatriculaRepoPort, NotaRepoPort, TurmaRepoPort, UsuarioRepoPort } from '../ports/out';

/** RF07 — Consulta turmas próprias com alunos ativos e suas notas. */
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
          .filter((matricula) => matricula.estaAtiva())
          .map((matricula) => alunosPorId.get(matricula.alunoId))
          .filter((aluno): aluno is Usuario => aluno !== undefined)
          .map((aluno) => ({
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            matricula: aluno.matricula,
          }));

        const alunosAtivos = new Set(alunosMatriculados.map((aluno) => aluno.id));
        return {
          id: turma.id,
          codigo: turma.codigo,
          disciplina: turma.disciplina,
          periodoLetivo: turma.periodoLetivo,
          professorId: turma.professorId,
          professorNome: nomesProfessores.get(turma.professorId),
          alunos: alunosMatriculados,
          notas: notas
            .filter((nota) => alunosAtivos.has(nota.alunoId))
            .map((nota) => ({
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
