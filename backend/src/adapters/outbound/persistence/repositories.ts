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

  async buscarPorAlunoETurma(alunoId: string, turmaId: string): Promise<Matricula | null> {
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
         WHERE aluno_id = $1 AND turma_id = $2
         LIMIT 1`,
        [alunoId, turmaId],
      );

      const row = rows[0];
      return row
        ? new Matricula({
            id: row.id,
            alunoId: row.aluno_id,
            turmaId: row.turma_id,
            ativa: Boolean(row.ativa),
            criadaEm: new Date(row.criada_em),
          })
        : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE aluno_id = ? AND turma_id = ?
           LIMIT 1`,
        )
        .get(alunoId, turmaId) as {
        id: string;
        aluno_id: string;
        turma_id: string;
        ativa: number;
        criada_em: string;
      } | undefined;

      return row
        ? new Matricula({
            id: row.id,
            alunoId: row.aluno_id,
            turmaId: row.turma_id,
            ativa: Boolean(row.ativa),
            criadaEm: new Date(row.criada_em),
          })
        : null;
    }

    return null;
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

  async salvar(nota: Nota): Promise<void> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      await this.db.pgPool.query(
        `INSERT INTO notas (id, aluno_id, turma_id, avaliacao, valor)
         VALUES ($1, $2, $3, $4, $5)`,
        [nota.id, nota.alunoId, nota.turmaId, nota.avaliacao, nota.valor],
      );
      return;
    }

    if (this.db.sqlite) {
      this.db.sqlite
        .prepare(
          `INSERT INTO notas (id, aluno_id, turma_id, avaliacao, valor)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(nota.id, nota.alunoId, nota.turmaId, nota.avaliacao, nota.valor);
    }
  }

  async atualizar(nota: Nota): Promise<void> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      await this.db.pgPool.query(
        `UPDATE notas
         SET aluno_id = $1, turma_id = $2, avaliacao = $3, valor = $4
         WHERE id = $5`,
        [nota.alunoId, nota.turmaId, nota.avaliacao, nota.valor, nota.id],
      );
      return;
    }

    if (this.db.sqlite) {
      this.db.sqlite
        .prepare(
          `UPDATE notas
           SET aluno_id = ?, turma_id = ?, avaliacao = ?, valor = ?
           WHERE id = ?`,
        )
        .run(nota.alunoId, nota.turmaId, nota.avaliacao, nota.valor, nota.id);
    }
  }

  async buscarPorId(id: string): Promise<Nota | null> {
    const mapearNota = (row: {
      id: string;
      aluno_id: string;
      turma_id: string;
      avaliacao: string;
      valor: number;
    }): Nota => new Nota({
      id: row.id,
      alunoId: row.aluno_id,
      turmaId: row.turma_id,
      avaliacao: row.avaliacao,
      valor: Number(row.valor),
    });

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<{
        id: string;
        aluno_id: string;
        turma_id: string;
        avaliacao: string;
        valor: number;
      }>(
        `SELECT id, aluno_id, turma_id, avaliacao, valor
         FROM notas WHERE id = $1 LIMIT 1`,
        [id],
      );
      return rows[0] ? mapearNota(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, avaliacao, valor
           FROM notas WHERE id = ? LIMIT 1`,
        )
        .get(id) as {
        id: string;
        aluno_id: string;
        turma_id: string;
        avaliacao: string;
        valor: number;
      } | undefined;
      return row ? mapearNota(row) : null;
    }

    return null;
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
