import { DomainError } from '../errors/DomainError';

export interface MatriculaProps {
  id: string;
  alunoId: string;
  turmaId: string;
  ativa?: boolean;
  criadaEm?: Date | string;
}

export class Matricula {
  public readonly id: string;
  public readonly alunoId: string;
  public readonly turmaId: string;
  private ativa: boolean;
  public readonly criadaEm: Date;

  constructor(props: MatriculaProps) {
    if (!props.id.trim() || !props.alunoId.trim() || !props.turmaId.trim()) {
      throw new DomainError('Matrícula exige identificador, aluno e turma válidos.');
    }
    if (props.ativa !== undefined && typeof props.ativa !== 'boolean') {
      throw new DomainError('A situação da matrícula deve ser booleana.');
    }

    this.id = props.id;
    this.alunoId = props.alunoId.trim();
    this.turmaId = props.turmaId.trim();
    this.ativa = props.ativa ?? true;
    this.criadaEm = props.criadaEm ? new Date(props.criadaEm) : new Date();
    if (Number.isNaN(this.criadaEm.getTime())) {
      throw new DomainError('Data de criação da matrícula inválida.');
    }
  }

  public estaAtiva(): boolean {
    return this.ativa;
  }

  public encerrar(): void {
    this.ativa = false;
  }
}
