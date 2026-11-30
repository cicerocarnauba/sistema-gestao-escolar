import { MatriculaRepoPort } from '../../../core/ports/out';
import { Matricula } from '../../../core/domain/entities/Matricula';
import { DatabaseClient } from './database';

interface MatriculaRow {
  id: string;
  aluno_id: string;
  turma_id: string;
  ativa: number;
  criada_em?: string;
}

export class MatriculaRepositoryAdapter implements MatriculaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  private mapRowToEntity(row: MatriculaRow): Matricula {
    return new Matricula({
      id: row.id,
      alunoId: row.aluno_id,
      turmaId: row.turma_id,
      ativa: Boolean(row.ativa),
      criadaEm: row.criada_em ? new Date(row.criada_em) : new Date(),
    });
  }

  async salvar(matricula: Matricula): Promise<void> {
    const ativaInt = matricula.ativa ? 1 : 0;
    const criadaEmIso = matricula.criadaEm.toISOString();

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      await this.db.pgPool.query(
        `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (aluno_id, turma_id) DO UPDATE
         SET ativa = EXCLUDED.ativa`,
        [matricula.id, matricula.alunoId, matricula.turmaId, ativaInt, criadaEmIso],
      );
      return;
    }

    if (this.db.sqlite) {
      this.db.sqlite
        .prepare(
          `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (aluno_id, turma_id) DO UPDATE
           SET ativa = excluded.ativa`,
        )
        .run(matricula.id, matricula.alunoId, matricula.turmaId, ativaInt, criadaEmIso);
    }
  }

  async buscarPorAlunoETurma(alunoId: string, turmaId: string): Promise<Matricula | null> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<MatriculaRow>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         WHERE aluno_id = $1 AND turma_id = $2
         LIMIT 1`,
        [alunoId, turmaId],
      );
      return rows[0] ? this.mapRowToEntity(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE aluno_id = ? AND turma_id = ?
           LIMIT 1`,
        )
        .get(alunoId, turmaId) as MatriculaRow | undefined;
      return row ? this.mapRowToEntity(row) : null;
    }

    return null;
  }

  async listarPorTurma(turmaId: string): Promise<Matricula[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<MatriculaRow>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         WHERE turma_id = $1 AND ativa = 1
         ORDER BY criada_em ASC`,
        [turmaId],
      );
      return rows.map((row) => this.mapRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE turma_id = ? AND ativa = 1
           ORDER BY criada_em ASC`,
        )
        .all(turmaId) as MatriculaRow[];
      return rows.map((row) => this.mapRowToEntity(row));
    }

    return [];
  }

  async listarPorAluno(alunoId: string): Promise<Matricula[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<MatriculaRow>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         WHERE aluno_id = $1 AND ativa = 1
         ORDER BY criada_em ASC`,
        [alunoId],
      );
      return rows.map((row) => this.mapRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE aluno_id = ? AND ativa = 1
           ORDER BY criada_em ASC`,
        )
        .all(alunoId) as MatriculaRow[];
      return rows.map((row) => this.mapRowToEntity(row));
    }

    return [];
  }
}
