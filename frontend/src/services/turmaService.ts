import { TurmaProfessor } from '../types';
import { ehNaoImplementado, requisicaoApi } from './api';
import { criarTurmasMock } from './mocks/turmasMock';

/**
 * Cliente do AcademicoController (C3).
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
