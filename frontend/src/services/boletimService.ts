import { ItemBoletim } from '../types';
import { requisicaoApi } from './api';

export function consultarBoletim(): Promise<ItemBoletim[]> {
  return requisicaoApi<ItemBoletim[]>('/boletim', {
    method: 'GET',
  });
}
