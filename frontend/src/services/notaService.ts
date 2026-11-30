import { EditarNotaPayload, LancarNotaPayload, Nota } from '../types';
import { requisicaoApi } from './api';

/**
 * Cliente do AvaliacaoController (C3).
 */
export function lancarNota(payload: LancarNotaPayload): Promise<Nota> {
  return requisicaoApi<Nota>('/notas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function editarNota(notaId: string, payload: EditarNotaPayload): Promise<Nota> {
  return requisicaoApi<Nota>(`/notas/${encodeURIComponent(notaId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
