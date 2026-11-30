import { PerfilUsuario } from '../entities/Usuario';
import { DomainError } from '../errors/DomainError';

export interface SolicitanteAutenticado {
  id: string;
  perfil: PerfilUsuario;
}

export const PERFIS_USUARIO: readonly PerfilUsuario[] = ['ADMIN', 'PROFESSOR', 'ALUNO'];

export function ehPerfilValido(perfil: unknown): perfil is PerfilUsuario {
  return typeof perfil === 'string' && PERFIS_USUARIO.includes(perfil as PerfilUsuario);
}

export function validarSolicitante(
  solicitante: SolicitanteAutenticado | undefined | null,
  perfisPermitidos: readonly PerfilUsuario[],
): SolicitanteAutenticado {
  if (!solicitante || typeof solicitante.id !== 'string' || !solicitante.id.trim()) {
    throw new DomainError('Usuário não autenticado.', 'UNAUTHORIZED');
  }

  if (!ehPerfilValido(solicitante.perfil)) {
    throw new DomainError('Perfil de usuário inválido.', 'UNAUTHORIZED');
  }

  if (!perfisPermitidos.includes(solicitante.perfil)) {
    throw new DomainError('Acesso negado para o perfil atual (RF02).', 'FORBIDDEN');
  }

  return {
    id: solicitante.id.trim(),
    perfil: solicitante.perfil,
  };
}
