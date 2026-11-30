import { DomainError } from '../errors/DomainError';

export type Perfil = 'ADMIN' | 'PROFESSOR' | 'ALUNO';

export interface UsuarioProps {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  senhaHash: string;
  perfil: Perfil;
}

export class Usuario {
  public readonly id: string;
  public readonly nome: string;
  public readonly email: string;
  public readonly matricula: string;
  public readonly senhaHash: string;
  public readonly perfil: Perfil;

  constructor(props: UsuarioProps) {
    if (!props.nome.trim()) {
      throw new DomainError('O nome do usuário é obrigatório.');
    }
    if (!props.email.includes('@')) {
      throw new DomainError('E-mail inválido.');
    }
    if (!props.matricula.trim()) {
      throw new DomainError('A matrícula/documento é obrigatória.');
    }
    if (!['ADMIN', 'PROFESSOR', 'ALUNO'].includes(props.perfil)) {
      throw new DomainError('Perfil de usuário inválido.');
    }

    this.id = props.id;
    this.nome = props.nome.trim();
    this.email = props.email.trim().toLowerCase();
    this.matricula = props.matricula.trim();
    this.senhaHash = props.senhaHash;
    this.perfil = props.perfil;
  }

  public possuiPerfil(perfil: Perfil): boolean {
    return this.perfil === perfil;
  }

  public possuiAlgumPerfil(perfis: readonly Perfil[]): boolean {
    return perfis.includes(this.perfil);
  }
}

export class Aluno extends Usuario {
  constructor(props: Omit<UsuarioProps, 'perfil'>) {
    super({ ...props, perfil: 'ALUNO' });
  }
}

export class Professor extends Usuario {
  constructor(props: Omit<UsuarioProps, 'perfil'>) {
    super({ ...props, perfil: 'PROFESSOR' });
  }
}
