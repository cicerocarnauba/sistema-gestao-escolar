import { PerfilUsuario, UsuarioResumo } from '../types';
import { requisicaoApi } from './api';

export function listarUsuarios(perfil?: PerfilUsuario): Promise<UsuarioResumo[]> {
  const query = perfil ? `?perfil=${encodeURIComponent(perfil)}` : '';
  return requisicaoApi<UsuarioResumo[]>(`/usuarios${query}`, {
    method: 'GET',
  });
}
