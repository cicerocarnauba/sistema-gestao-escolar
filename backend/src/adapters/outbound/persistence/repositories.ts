import { NotaRepoPort } from '../../../core/ports/out';
import { Nota } from '../../../core/domain/entities/Nota';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { DatabaseClient } from './database';
import { TurmaRepositoryAdapter } from './TurmaRepositoryAdapter';

export { UsuarioRepositoryAdapter } from './UsuarioRepositoryAdapter';
export { TurmaRepositoryAdapter, TurmaRepositoryAdapter as SqlTurmaRepository };
export {
  MatriculaRepositoryAdapter,
  MatriculaRepositoryAdapter as SqlMatriculaRepository,
} from './MatriculaRepositoryAdapter';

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
