import { MatriculaRepoPort } from '../../../core/ports/out';
import { Matricula } from '../../../core/domain/entities/Matricula';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { DatabaseClient } from './database';

interface MatriculaRow {
  id: string;
  aluno_id: string;
  turma_id: string;
  ativa: number;
  criada_em?: string;
}

const MENSAGEM_CONFLITO_RN03 =
  'Violação da RN03: O aluno já está matriculado nesta turma para o período letivo informado.';

function mapearMatricula(row: MatriculaRow): Matricula {
  return new Matricula({
    id: row.id,
    alunoId: row.aluno_id,
    turmaId: row.turma_id,
    ativa: Boolean(row.ativa),
    criadaEm: row.criada_em ?? new Date(),
  });
}

function ehViolacaoDeUnicidade(erro: unknown): boolean {
  if (!erro || typeof erro !== 'object' || !('code' in erro)) {
    return false;
  }

  return (
    erro.code === '23505' ||
    erro.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
    erro.code === 'SQLITE_CONSTRAINT_PRIMARYKEY'
  );
}

export class MatriculaRepositoryAdapter implements MatriculaRepoPort {
  constructor(private readonly db: DatabaseClient) {}

  async salvar(matricula: Matricula): Promise<void> {
    const parametros = [
      matricula.id,
      matricula.alunoId,
      matricula.turmaId,
      matricula.estaAtiva() ? 1 : 0,
      matricula.criadaEm.toISOString(),
    ];

    try {
      if (this.db.driver === 'postgres' && this.db.pgPool) {
        await this.db.pgPool.query(
          `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
           VALUES ($1, $2, $3, $4, $5)`,
          parametros,
        );
        return;
      }

      if (this.db.sqlite) {
        this.db.sqlite
          .prepare(
            `INSERT INTO matriculas (id, aluno_id, turma_id, ativa, criada_em)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run(...parametros);
        return;
      }
    } catch (erro) {
      if (ehViolacaoDeUnicidade(erro)) {
        throw new DomainError(MENSAGEM_CONFLITO_RN03, 'CONFLICT');
      }
      throw erro;
    }

    throw new Error('Nenhum driver de banco de dados está disponível para salvar a matrícula.');
  }

  async atualizar(matricula: Matricula): Promise<void> {
    const ativaInt = matricula.estaAtiva() ? 1 : 0;
    const criadaEmIso = matricula.criadaEm.toISOString();
    let alteradas: number | null;

    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const resultado = await this.db.pgPool.query(
        `UPDATE matriculas
         SET ativa = $1, criada_em = $2
         WHERE id = $3 AND ativa <> $1`,
        [ativaInt, criadaEmIso, matricula.id],
      );
      alteradas = resultado.rowCount;
    } else if (this.db.sqlite) {
      const resultado = this.db.sqlite
        .prepare(
          `UPDATE matriculas
           SET ativa = ?, criada_em = ?
           WHERE id = ? AND ativa <> ?`,
        )
        .run(ativaInt, criadaEmIso, matricula.id, ativaInt);
      alteradas = resultado.changes;
    } else {
      throw new Error('Nenhum driver de banco de dados está disponível para atualizar a matrícula.');
    }

    if (matricula.estaAtiva() && alteradas === 0) {
      throw new DomainError(MENSAGEM_CONFLITO_RN03, 'CONFLICT');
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
      return rows[0] ? mapearMatricula(rows[0]) : null;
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
      return row ? mapearMatricula(row) : null;
    }

    throw new Error('Nenhum driver de banco de dados está disponível para consultar matrículas.');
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
      return rows.map(mapearMatricula);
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
      return rows.map(mapearMatricula);
    }

    throw new Error('Nenhum driver de banco de dados está disponível para listar matrículas.');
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
      return rows.map(mapearMatricula);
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
      return rows.map(mapearMatricula);
    }

    throw new Error('Nenhum driver de banco de dados está disponível para listar matrículas.');
  }

  async listarTodas(): Promise<Matricula[]> {
    if (this.db.driver === 'postgres' && this.db.pgPool) {
      const { rows } = await this.db.pgPool.query<MatriculaRow>(
        `SELECT id, aluno_id, turma_id, ativa, criada_em
         FROM matriculas
         ORDER BY criada_em DESC`,
      );
      return rows.map(mapearMatricula);
    }

    if (this.db.sqlite) {
      const rows = this.db.sqlite
        .prepare(
          `SELECT id, aluno_id, turma_id, ativa, criada_em
           FROM matriculas
           ORDER BY criada_em DESC`,
        )
        .all() as MatriculaRow[];
      return rows.map(mapearMatricula);
    }

    throw new Error('Nenhum driver de banco de dados está disponível para listar matrículas.');
  }
}
