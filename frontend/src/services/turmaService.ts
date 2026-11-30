import {
  CriarTurmaPayload,
  PerfilUsuario,
  TurmaProfessor,
  TurmaResumo,
  UsuarioResumo,
} from '../types';
import { requisicaoApi } from './api';

/**
 * Cliente do AcademicoController (C3).
 */
export function criarTurma(payload: CriarTurmaPayload): Promise<TurmaResumo> {
  return requisicaoApi<TurmaResumo>('/turmas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listarTurmas(): Promise<TurmaResumo[]> {
  return requisicaoApi<TurmaResumo[]>('/turmas', {
    method: 'GET',
  });
}

export function listarUsuarios(perfil?: PerfilUsuario): Promise<UsuarioResumo[]> {
  const query = perfil ? `?perfil=${encodeURIComponent(perfil)}` : '';
  return requisicaoApi<UsuarioResumo[]>(`/usuarios${query}`, {
    method: 'GET',
  });
}

/**
 * RF07 — turmas vinculadas ao professor autenticado, com alunos matriculados e notas.
 * Endpoint: GET /professores/me/turmas
 */
export function listarTurmasProfessor(): Promise<TurmaProfessor[]> {
  return requisicaoApi<TurmaProfessor[]>('/professores/me/turmas', {
    method: 'GET',
  });
}
