import crypto from 'node:crypto';
import { Nota } from '../domain/entities/Nota';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import { LancarNotaInput, LancarNotaPort, NotaOutput, SolicitanteAutenticado } from '../ports/in';
import { MatriculaRepoPort, NotaRepoPort, TurmaRepoPort } from '../ports/out';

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
    if (professorInformado !== autenticado.id) {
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

    if (!turma.professorETitular(professorId)) {
      throw new DomainError(
        'Apenas o professor titular da turma pode lançar ou editar notas (RN02).',
        'FORBIDDEN',
      );
    }

    const matricula = await this.matriculaRepo.buscarPorAlunoETurma(alunoId, turmaId);
    if (!matricula?.estaAtiva()) {
      throw new DomainError(
        'O aluno precisa possuir matrícula ativa na turma (RN04).',
        'VALIDATION_ERROR',
      );
    }

    if (input.notaId !== undefined) {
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

      notaAtual.atualizar(avaliacao, valor);
      await this.notaRepo.atualizar(notaAtual);
      return this.mapearNota(notaAtual);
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
