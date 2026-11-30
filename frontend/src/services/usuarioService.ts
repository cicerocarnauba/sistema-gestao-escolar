import { PerfilUsuario, UsuarioResumo } from '../types';
import { requisicaoApi } from './api';

type CadastrarUsuarioPayload = Pick<UsuarioResumo, 'nome' | 'email' | 'matricula'> & {
  perfil: Exclude<PerfilUsuario, 'ADMIN'>;
  senha: string;
};

export function cadastrarUsuario(payload: CadastrarUsuarioPayload): Promise<UsuarioResumo> {
  return requisicaoApi<UsuarioResumo>('/usuarios', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listarUsuarios(perfil?: PerfilUsuario): Promise<UsuarioResumo[]> {
  const query = perfil ? `?perfil=${encodeURIComponent(perfil)}` : '';
  return requisicaoApi<UsuarioResumo[]>(`/usuarios${query}`, {
    method: 'GET',
  });
}
