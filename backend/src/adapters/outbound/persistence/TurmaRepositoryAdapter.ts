import { TurmaRepoPort } from '../../../core/ports/out';
import { Turma } from '../../../core/domain/entities/Turma';
import { Matricula } from '../../../core/domain/entities/Matricula';
import { DatabaseClient } from './database';

interface TurmaRow {
  id: string;
  codigo: string;
  disciplina: string;
  periodo_letivo: string;
  professor_id: string;
}

interface MatriculaRow {
  id: string;
  aluno_id: string;
  turma_id: string;
  ativa: number;
  criada_em?: string;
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

  private mapMatriculaRowToEntity(row: MatriculaRow): Matricula {
    return new Matricula({
      id: row.id,
      alunoId: row.aluno_id,
      turmaId: row.turma_id,
      ativa: Boolean(row.ativa),
      criadaEm: row.criada_em ? new Date(row.criada_em) : new Date(),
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

  async salvarMatricula(matricula: Matricula): Promise<void> {
    const ativaInt = matricula.ativa ? 1 : 0;
    const criadaEmIso = matricula.criadaEm.toISOString();

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      await this.db.pgPool.query(
        `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
         VALUES ($1, $2, $3, $4, $5)`,
        [matricula.id, matricula.alunoId, matricula.turmaId, ativaInt, criadaEmIso],
      );
      return;
    }

    if (this.db.sqlite) {
      this.db.sqlite
        .prepare(
          `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(matricula.id, matricula.alunoId, matricula.turmaId, ativaInt, criadaEmIso);
    }
  }

  async buscarMatriculaAtiva(alunoId: string, turmaId: string): Promise<Matricula | null> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<MatriculaRow>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         WHERE aluno_id = $1 AND turma_id = $2 AND ativa = 1
         LIMIT 1`,
        [alunoId, turmaId],
      );
      return rows[0] ? this.mapMatriculaRowToEntity(rows[0]) : null;
    }

    if (this.db.sqlite) {
      const row = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           WHERE aluno_id = ? AND turma_id = ? AND ativa = 1
           LIMIT 1`,
        )
        .get(alunoId, turmaId) as MatriculaRow | undefined;
      return row ? this.mapMatriculaRowToEntity(row) : null;
    }

    return null;
  }
}
