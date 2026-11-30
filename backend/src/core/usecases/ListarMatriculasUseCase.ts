import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  ListarMatriculasPort,
  MatriculaDetalhadaOutput,
  SolicitanteAutenticado,
} from '../ports/in';
import { MatriculaRepoPort, TurmaRepoPort, UsuarioRepoPort } from '../ports/out';

export class ListarMatriculasUseCase implements ListarMatriculasPort {
  constructor(
    private readonly matriculaRepo: MatriculaRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly usuarioRepo: UsuarioRepoPort,
  ) {}

  async executar(solicitante: SolicitanteAutenticado): Promise<MatriculaDetalhadaOutput[]> {
    validarSolicitante(solicitante, ['ADMIN']);
    const [matriculas, turmas, usuarios] = await Promise.all([
      this.matriculaRepo.listarTodas(),
      this.turmaRepo.listarTodas(),
      this.usuarioRepo.listar(),
    ]);

    const turmasPorId = new Map(turmas.map((turma) => [turma.id, turma]));
    const usuariosPorId = new Map(usuarios.map((usuario) => [usuario.id, usuario]));

    return matriculas.map((matricula) => {
      const aluno = usuariosPorId.get(matricula.alunoId);
      const turma = turmasPorId.get(matricula.turmaId);
      if (!aluno || !turma) {
        throw new DomainError(
          'Não foi possível carregar os dados associados a uma matrícula.',
          'NOT_FOUND',
        );
      }

      const professor = usuariosPorId.get(turma.professorId);
      if (!professor) {
        throw new DomainError(
          'Professor titular da turma não encontrado.',
          'NOT_FOUND',
        );
      }

      return {
        id: matricula.id,
        alunoId: matricula.alunoId,
        alunoNome: aluno.nome,
        alunoMatricula: aluno.matricula,
        turmaId: turma.id,
        turmaCodigo: turma.codigo,
        turmaDisciplina: turma.disciplina,
        periodoLetivo: turma.periodoLetivo,
        professorNome: professor.nome,
        ativa: matricula.estaAtiva(),
        criadaEm: matricula.criadaEm.toISOString(),
      };
    });
  }
}
