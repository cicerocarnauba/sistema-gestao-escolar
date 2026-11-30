import crypto from 'node:crypto';
import { Matricula } from '../domain/entities/Matricula';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  MatricularAlunoInput,
  MatricularAlunoPort,
  MatriculaOutput,
  SolicitanteAutenticado,
} from '../ports/in';
import { MatriculaRepoPort, TurmaRepoPort, UsuarioRepoPort } from '../ports/out';

const MENSAGEM_CONFLITO_RN03 =
  'Violação da RN03: O aluno já está matriculado nesta turma para o período letivo informado.';

export class MatricularAlunoUseCase implements MatricularAlunoPort {
  constructor(
    private readonly usuarioRepo: UsuarioRepoPort,
    private readonly turmaRepo: TurmaRepoPort,
    private readonly matriculaRepo: MatriculaRepoPort,
  ) {}

  async executar(
    input: MatricularAlunoInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<MatriculaOutput> {
    validarSolicitante(solicitante, ['ADMIN']);
    const alunoId = typeof input?.alunoId === 'string' ? input.alunoId.trim() : '';
    const turmaId = typeof input?.turmaId === 'string' ? input.turmaId.trim() : '';

    if (!alunoId || !turmaId) {
      throw new DomainError(
        'Informe o aluno e a turma para efetivar a matrícula.',
        'VALIDATION_ERROR',
      );
    }

    const aluno = await this.usuarioRepo.buscarPorId(alunoId);
    if (!aluno) {
      throw new DomainError('Aluno não encontrado.', 'NOT_FOUND');
    }
    if (!aluno.possuiPerfil('ALUNO')) {
      throw new DomainError(
        'O usuário informado não possui perfil de aluno.',
        'UNPROCESSABLE_ENTITY',
      );
    }

    const turma = await this.turmaRepo.buscarPorId(turmaId);
    if (!turma) {
      throw new DomainError('Turma não encontrada.', 'NOT_FOUND');
    }

    const [matriculaNaTurma, matriculasDoAluno] = await Promise.all([
      this.matriculaRepo.buscarPorAlunoETurma(alunoId, turmaId),
      this.matriculaRepo.listarPorAluno(alunoId),
    ]);

    if (matriculaNaTurma?.estaAtiva()) {
      throw new DomainError(MENSAGEM_CONFLITO_RN03, 'CONFLICT');
    }

    const matriculasAtivas = matriculasDoAluno.filter((matricula) => matricula.estaAtiva());
    if (matriculasAtivas.length > 0) {
      const todasTurmas = await this.turmaRepo.listarTodas();
      const turmasPorId = new Map(todasTurmas.map((item) => [item.id, item]));

      for (const matriculaExistente of matriculasAtivas) {
        const turmaMatriculada = turmasPorId.get(matriculaExistente.turmaId);
        if (!turmaMatriculada) {
          throw new DomainError(
            'Não foi possível validar uma matrícula existente: turma não encontrada.',
            'NOT_FOUND',
          );
        }
        if (
          turmaMatriculada.codigo === turma.codigo &&
          turmaMatriculada.periodoLetivo === turma.periodoLetivo
        ) {
          throw new DomainError(MENSAGEM_CONFLITO_RN03, 'CONFLICT');
        }
      }
    }

    const matricula = new Matricula({
      id: matriculaNaTurma ? matriculaNaTurma.id : crypto.randomUUID(),
      alunoId,
      turmaId,
      ativa: true,
      criadaEm: new Date().toISOString(),
    });

    if (matriculaNaTurma) {
      await this.matriculaRepo.atualizar(matricula);
    } else {
      await this.matriculaRepo.salvar(matricula);
    }

    return {
      id: matricula.id,
      alunoId: matricula.alunoId,
      turmaId: matricula.turmaId,
      ativa: matricula.estaAtiva(),
    };
  }
}
