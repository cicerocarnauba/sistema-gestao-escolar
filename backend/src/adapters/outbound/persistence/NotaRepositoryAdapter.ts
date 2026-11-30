import { NotaRepoPort } from '../../../core/ports/out';
import { Nota } from '../../../core/domain/entities/Nota';
import { DatabaseClient } from './database';

interface NotaRow {
  id: string;
  aluno_id: string;
  turma_id: string;
  avaliacao: string;
  valor: number;
}

export class NotaRepositoryAdapter implements NotaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  private mapRowToEntity(row: NotaRow): Nota {
    return new Nota({
      id: row.id,
      alunoId: row.aluno_id,
      turmaId: row.turma_id,
      avaliacao: row.avaliacao,
      valor: Number(row.valor),
    });
  }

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
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<NotaRow>(
        `SELECT id, aluno_id, turma_id, avaliacao, valor
         FROM notas
         WHERE id = $1
         LIMIT 1`,
        [id],
      );
      return rows[0] ? this.mapRowToEntity(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, avaliacao, valor
           FROM notas
           WHERE id = ?
           LIMIT 1`,
        )
        .get(id) as NotaRow | undefined;
      return row ? this.mapRowToEntity(row) : null;
    }

    return null;
  }

  async listarPorAlunoETurma(alunoId: string, turmaId: string): Promise<Nota[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<NotaRow>(
        `SELECT id, aluno_id, turma_id, avaliacao, valor
         FROM notas
         WHERE aluno_id = $1 AND turma_id = $2
         ORDER BY avaliacao ASC`,
        [alunoId, turmaId],
      );
      return rows.map((row) => this.mapRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, avaliacao, valor
           FROM notas
           WHERE aluno_id = ? AND turma_id = ?
           ORDER BY avaliacao ASC`,
        )
        .all(alunoId, turmaId) as NotaRow[];
      return rows.map((row) => this.mapRowToEntity(row));
    }

    return [];
  }

  async listarPorAluno(alunoId: string): Promise<Nota[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<NotaRow>(
        `SELECT id, aluno_id, turma_id, avaliacao, valor
         FROM notas
         WHERE aluno_id = $1
         ORDER BY avaliacao ASC`,
        [alunoId],
      );
      return rows.map((row) => this.mapRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, avaliacao, valor
           FROM notas
           WHERE aluno_id = ?
           ORDER BY avaliacao ASC`,
        )
        .all(alunoId) as NotaRow[];
      return rows.map((row) => this.mapRowToEntity(row));
    }

    return [];
  }

  async listarPorTurma(turmaId: string): Promise<Nota[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<NotaRow>(
        `SELECT id, aluno_id, turma_id, avaliacao, valor
         FROM notas
         WHERE turma_id = $1
         ORDER BY aluno_id ASC, avaliacao ASC`,
        [turmaId],
      );
      return rows.map((row) => this.mapRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, avaliacao, valor
           FROM notas
           WHERE turma_id = ?
           ORDER BY aluno_id ASC, avaliacao ASC`,
        )
        .all(turmaId) as NotaRow[];
      return rows.map((row) => this.mapRowToEntity(row));
    }

    return [];
  }
}
