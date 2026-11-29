import {
  CriarTurmaPayload,
  PerfilUsuario,
  TurmaProfessor,
  TurmaResumo,
  UsuarioResumo,
} from '../types';
import { ehNaoImplementado, requisicaoApi } from './api';
import { criarTurmasMock } from './mocks/turmasMock';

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
 * RF07 — turmas vinculadas ao professor autenticado, com alunos matriculados.
 * Endpoint: GET /turmas
 */
export async function listarTurmasProfessor(
  professorId: string,
  professorNome: string,
): Promise<TurmaProfessor[]> {
  try {
    return await requisicaoApi<TurmaProfessor[]>('/turmas', { method: 'GET' });
  } catch (err) {
    // TEMPORÁRIO: remover quando ConsultarTurmasUseCase (RF07) for implementado.
    if (ehNaoImplementado(err)) return criarTurmasMock(professorId, professorNome);
    throw err;
  }
}
