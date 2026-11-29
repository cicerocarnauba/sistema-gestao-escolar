import {
  MatriculaRepoPort,
  NotaRepoPort,
} from '../../../core/ports/out';
import { Matricula } from '../../../core/domain/entities/Matricula';
import { Nota } from '../../../core/domain/entities/Nota';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { DatabaseClient } from './database';
import { TurmaRepositoryAdapter } from './TurmaRepositoryAdapter';

export { UsuarioRepositoryAdapter } from './UsuarioRepositoryAdapter';
export { TurmaRepositoryAdapter, TurmaRepositoryAdapter as SqlTurmaRepository };

export class SqlMatriculaRepository implements MatriculaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  async salvar(_matricula: Matricula): Promise<void> {
    void this.db;
    throw new DomainError('SqlMatriculaRepository.salvar pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async buscarPorAlunoETurma(_alunoId: string, _turmaId: string): Promise<Matricula | null> {
    void this.db;
    throw new DomainError('SqlMatriculaRepository.buscarPorAlunoETurma pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async listarPorTurma(turmaId: string): Promise<Matricula[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<{
        id: string;
        aluno_id: string;
        turma_id: string;
        ativa: boolean | number;
        criada_em: string;
      }>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         WHERE turma_id = $1
         ORDER BY criada_em ASC`,
        [turmaId],
      );

      return rows.map((row) => new Matricula({
        id: row.id,
        alunoId: row.aluno_id,
        turmaId: row.turma_id,
        ativa: Boolean(row.ativa),
        criadaEm: new Date(row.criada_em),
      }));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE turma_id = ?
           ORDER BY criada_em ASC`,
        )
        .all(turmaId) as Array<{
        id: string;
        aluno_id: string;
        turma_id: string;
        ativa: number;
        criada_em: string;
      }>;

      return rows.map((row) => new Matricula({
        id: row.id,
        alunoId: row.aluno_id,
        turmaId: row.turma_id,
        ativa: Boolean(row.ativa),
        criadaEm: new Date(row.criada_em),
      }));
    }

    return [];
  }

  async listarPorAluno(_alunoId: string): Promise<Matricula[]> {
    void this.db;
    throw new DomainError('SqlMatriculaRepository.listarPorAluno pendente de implementação.', 'NOT_IMPLEMENTED');
  }
}

export class SqlNotaRepository implements NotaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  async salvar(_nota: Nota): Promise<void> {
    void this.db;
    throw new DomainError('SqlNotaRepository.salvar pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async atualizar(_nota: Nota): Promise<void> {
    void this.db;
    throw new DomainError('SqlNotaRepository.atualizar pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async buscarPorId(_id: string): Promise<Nota | null> {
    void this.db;
    throw new DomainError('SqlNotaRepository.buscarPorId pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async listarPorAlunoETurma(_alunoId: string, _turmaId: string): Promise<Nota[]> {
    void this.db;
    throw new DomainError('SqlNotaRepository.listarPorAlunoETurma pendente de implementação.', 'NOT_IMPLEMENTED');
  }

  async listarPorTurma(_turmaId: string): Promise<Nota[]> {
    void this.db;
    throw new DomainError('SqlNotaRepository.listarPorTurma pendente de implementação.', 'NOT_IMPLEMENTED');
  }
}
