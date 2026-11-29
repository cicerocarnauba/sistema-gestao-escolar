import { EditarNotaPayload, LancarNotaPayload, Nota } from '../types';
import { ehNaoImplementado, requisicaoApi } from './api';

/**
 * Cliente do AvaliacaoController (C3).
 * RF08 — lançamento e edição de notas (LancarNotaPort).
 */

/** POST /notas */
export async function lancarNota(payload: LancarNotaPayload): Promise<Nota> {
  try {
    return await requisicaoApi<Nota>('/notas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // TEMPORÁRIO: remover quando LancarNotaUseCase (RF08) for implementado.
    if (ehNaoImplementado(err)) return { id: `nota-${Date.now()}`, ...payload };
    throw err;
  }
}

/** PUT /notas/:id */
export async function editarNota(notaId: string, payload: EditarNotaPayload): Promise<Nota> {
  try {
    return await requisicaoApi<Nota>(`/notas/${encodeURIComponent(notaId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // TEMPORÁRIO: remover quando LancarNotaUseCase (RF08) for implementado.
    if (ehNaoImplementado(err)) return { id: notaId, ...payload };
    throw err;
  }
}
