import { TurmaRepoPort } from '../../../core/ports/out';
import { Turma } from '../../../core/domain/entities/Turma';
import { DatabaseClient } from './database';

interface TurmaRow {
  id: string;
  codigo: string;
  disciplina: string;
  periodo_letivo: string;
  professor_id: string;
}

export class TurmaRepositoryAdapter implements TurmaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  private mapTurmaRowToEntity(row: TurmaRow): Turma {
    return new Turma({
      id: row.id,
      codigo: row.codigo,
      disciplina: row.disciplina,
      periodoLetivo: row.periodo_letivo,
      professorId: row.professor_id,
    });
  }

  async salvar(turma: Turma): Promise<void> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      await this.db.pgPool.query(
        `INSERT INTO turmas (id, codigo, disciplina, periodo_letivo, professor_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          turma.id,
          turma.codigo,
          turma.disciplina,
          turma.periodoLetivo,
          turma.professorId,
        ],
      );
      return;
    }

    if (this.db.sqlite) {
      this.db.sqlite
        .prepare(
          `INSERT INTO turmas (id, codigo, disciplina, periodo_letivo, professor_id)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(
          turma.id,
          turma.codigo,
          turma.disciplina,
          turma.periodoLetivo,
          turma.professorId,
        );
    }
  }

  async buscarPorId(id: string): Promise<Turma | null> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT id, codigo, disciplina, periodo_letivo, professor_id
         FROM turmas
         WHERE id = $1
         LIMIT 1`,
        [id],
      );
      return rows[0] ? this.mapTurmaRowToEntity(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, codigo, disciplina, periodo_letivo, professor_id
           FROM turmas
           WHERE id = ?
           LIMIT 1`,
        )
        .get(id) as TurmaRow | undefined;
      return row ? this.mapTurmaRowToEntity(row) : null;
    }

    return null;
  }

  async buscarPorCodigo(codigo: string, periodoLetivo: string): Promise<Turma | null> {
    const codigoNormalizado = codigo.trim().toUpperCase();
    const periodoNormalizado = periodoLetivo.trim();

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT id, codigo, disciplina, periodo_letivo, professor_id
         FROM turmas
         WHERE UPPER(codigo) = $1 AND periodo_letivo = $2
         LIMIT 1`,
        [codigoNormalizado, periodoNormalizado],
      );
      return rows[0] ? this.mapTurmaRowToEntity(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, codigo, disciplina, periodo_letivo, professor_id
           FROM turmas
           WHERE UPPER(codigo) = ? AND periodo_letivo = ?
           LIMIT 1`,
        )
        .get(codigoNormalizado, periodoNormalizado) as TurmaRow | undefined;
      return row ? this.mapTurmaRowToEntity(row) : null;
    }

    return null;
  }

  async listarPorIds(ids: readonly string[]): Promise<Turma[]> {
    if (ids.length === 0) return [];

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT id, codigo, disciplina, periodo_letivo, professor_id
         FROM turmas
         WHERE id = ANY($1::text[])
         ORDER BY periodo_letivo DESC, codigo ASC`,
        [ids],
      );
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, codigo, disciplina, periodo_letivo, professor_id
           FROM turmas
           WHERE id IN (SELECT value FROM json_each(?))
           ORDER BY periodo_letivo DESC, codigo ASC`,
        )
        .all(JSON.stringify(ids)) as TurmaRow[];
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    return [];
  }

  async listarTodas(): Promise<Turma[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT id, codigo, disciplina, periodo_letivo, professor_id
         FROM turmas
         ORDER BY periodo_letivo DESC, codigo ASC`,
      );
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, codigo, disciplina, periodo_letivo, professor_id
           FROM turmas
           ORDER BY periodo_letivo DESC, codigo ASC`,
        )
        .all() as TurmaRow[];
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    return [];
  }

  async listarPorProfessor(professorId: string): Promise<Turma[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT id, codigo, disciplina, periodo_letivo, professor_id
         FROM turmas
         WHERE professor_id = $1
         ORDER BY periodo_letivo DESC, codigo ASC`,
        [professorId],
      );
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, codigo, disciplina, periodo_letivo, professor_id
           FROM turmas
           WHERE professor_id = ?
           ORDER BY periodo_letivo DESC, codigo ASC`,
        )
        .all(professorId) as TurmaRow[];
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    return [];
  }

  async listarPorAlunoMatriculado(alunoId: string): Promise<Turma[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<TurmaRow>(
        `SELECT t.id, t.codigo, t.disciplina, t.periodo_letivo, t.professor_id
         FROM turmas t
         INNER JOIN matriculas m ON m.turma_id = t.id
         WHERE m.aluno_id = $1 AND m.ativa = 1
         ORDER BY t.periodo_letivo DESC, t.codigo ASC`,
        [alunoId],
      );
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT t.id, t.codigo, t.disciplina, t.periodo_letivo, t.professor_id
           FROM turmas t
           INNER JOIN matriculas m ON m.turma_id = t.id
           WHERE m.aluno_id = ? AND m.ativa = 1
           ORDER BY t.periodo_letivo DESC, t.codigo ASC`,
        )
        .all(alunoId) as TurmaRow[];
      return rows.map((row) => this.mapTurmaRowToEntity(row));
    }

    return [];
  }
}
