import { PERFIS_USUARIO, PerfilUsuario, TokenJwtPayload } from '../types';

const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3333';
export const TOKEN_STORAGE_KEY = 'sge_token';
export const USER_STORAGE_KEY = 'sge_usuario';
export const EVENTO_NAO_AUTORIZADO = 'sge:unauthorized';

export class ApiError extends Error {
  public readonly status: number;
  public readonly codigo: string;

  constructor(status: number, codigo: string, mensagem: string) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.codigo = codigo;
  }
}

/** Endpoint previsto nos diagramas, mas ainda sem caso de uso no backend (501). */
export function ehNaoImplementado(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 501 || err.codigo === 'NOT_IMPLEMENTED');
}

export function ehPerfilValido(perfil: unknown): perfil is PerfilUsuario {
  return typeof perfil === 'string' && PERFIS_USUARIO.includes(perfil as PerfilUsuario);
}

export function decodificarTokenJwt(token: string | null): TokenJwtPayload | null {
  if (!token) {
    return null;
  }
  const partes = token.split('.');
  if (partes.length !== 3) {
    return null;
  }

  try {
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const base64ComPadding = pad === 0 ? base64 : base64 + '='.repeat(4 - pad);
    const json = atob(base64ComPadding);
    const payload = JSON.parse(json) as Partial<TokenJwtPayload>;

    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      !payload.sub.trim() ||
      !ehPerfilValido(payload.perfil)
    ) {
      return null;
    }

    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return null;
    }

    return {
      sub: payload.sub.trim(),
      email: typeof payload.email === 'string' ? payload.email : '',
      perfil: payload.perfil,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function obterTokenSalvo(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function salvarToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function removerToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function limparSessaoArmazenada(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export async function requisicaoApi<T>(
  caminho: string,
  opcoes: RequestInit = {},
): Promise<T> {
  const token = obterTokenSalvo();
  const headers = new Headers(opcoes.headers);

  if (!headers.has('Content-Type') && opcoes.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
    ...opcoes,
    headers,
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 && caminho !== '/auth/login') {
      limparSessaoArmazenada();
      window.dispatchEvent(new CustomEvent(EVENTO_NAO_AUTORIZADO));
    }
    throw new ApiError(
      resposta.status,
      dados.erro || 'HTTP_ERROR',
      dados.mensagem || 'Falha ao comunicar com a API.',
    );
  }

  return dados as T;
}
