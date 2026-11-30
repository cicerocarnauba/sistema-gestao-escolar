import { Turma } from '../domain/entities/Turma';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import { ConsultarTurmasFiltro, ConsultarTurmasPort, TurmaResumoOutput } from '../ports/in';
import { TurmaRepoPort, UsuarioRepoPort } from '../ports/out';

export class ConsultarTurmasUseCase implements ConsultarTurmasPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly usuarioRepo: UsuarioRepoPort,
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

    const professores = await this.usuarioRepo.listar('PROFESSOR');
    const nomesProfessores = new Map(professores.map((professor) => [professor.id, professor.nome]));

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
