import crypto from 'node:crypto';
import { Turma } from '../domain/entities/Turma';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  CriarTurmaInput,
  CriarTurmaPort,
  SolicitanteAutenticado,
  TurmaResumoOutput,
} from '../ports/in';
import { TurmaRepoPort, UsuarioRepoPort } from '../ports/out';

/**
 * RF04 — Cadastrar Turma
 * Administrador cria turmas (POST /turmas) com código identificador,
 * disciplina, período letivo e professor titular responsável.
 */
export class CriarTurmaUseCase implements CriarTurmaPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly usuarioRepo: UsuarioRepoPort,
  ) {}

  async executar(
    input: CriarTurmaInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<TurmaResumoOutput> {
    validarSolicitante(solicitante, ['ADMIN']);
    const codigo = typeof input?.codigo === 'string' ? input.codigo.trim().toUpperCase() : '';
    const disciplina = typeof input?.disciplina === 'string' ? input.disciplina.trim() : '';
    const periodoLetivo = typeof input?.periodoLetivo === 'string' ? input.periodoLetivo.trim() : '';
    const professorId = typeof input?.professorId === 'string' ? input.professorId.trim() : '';

    const novaTurma = new Turma({
      id: crypto.randomUUID(),
      codigo,
      disciplina,
      periodoLetivo,
      professorId,
    });

    const professor = await this.usuarioRepo.buscarPorId(novaTurma.professorId);
    if (!professor) {
      throw new DomainError('Professor responsável não encontrado.', 'NOT_FOUND');
    }

    if (!professor.possuiPerfil('PROFESSOR')) {
      throw new DomainError(
        'O usuário informado como responsável pela turma não possui perfil de Professor.',
        'VALIDATION_ERROR',
      );
    }

    const turmaExistente = await this.turmaRepo.buscarPorCodigo(
      novaTurma.codigo,
      novaTurma.periodoLetivo,
    );
    if (turmaExistente) {
      throw new DomainError(
        `Já existe uma turma cadastrada com o código ${novaTurma.codigo} no período letivo ${novaTurma.periodoLetivo}.`,
        'CONFLICT',
      );
    }

    await this.turmaRepo.salvar(novaTurma);

    return {
      id: novaTurma.id,
      codigo: novaTurma.codigo,
      disciplina: novaTurma.disciplina,
      periodoLetivo: novaTurma.periodoLetivo,
      professorId: novaTurma.professorId,
      professorNome: professor.nome,
    };
  }
}
