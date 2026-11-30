import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PerfilUsuario, UsuarioAutenticado } from '../types';
import {
  decodificarTokenJwt,
  ehPerfilValido,
  EVENTO_NAO_AUTORIZADO,
  limparSessaoArmazenada,
  obterTokenSalvo,
  salvarToken,
  USER_STORAGE_KEY,
} from '../services/api';

interface AuthContextValue {
  usuario: UsuarioAutenticado | null;
  autenticado: boolean;
  registrarSessao: (token: string, usuario: UsuarioAutenticado) => void;
  encerrarSessao: () => void;
  possuiPerfil: (...perfis: PerfilUsuario[]) => boolean;
  rotaInicialPorPerfil: (perfil?: PerfilUsuario | null) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function rotaInicialPorPerfil(perfil?: PerfilUsuario | null): string {
  switch (perfil) {
    case 'ADMIN':
      return '/admin/turmas';
    case 'PROFESSOR':
      return '/professor/turmas';
    case 'ALUNO':
      return '/aluno/boletim';
    default:
      return '/login';
  }
}

export function carregarSessaoValida(): UsuarioAutenticado | null {
  const token = obterTokenSalvo();
  const payload = decodificarTokenJwt(token);
  const salvo = localStorage.getItem(USER_STORAGE_KEY);

  if (!payload || !salvo) {
    if (token || salvo) {
      limparSessaoArmazenada();
    }
    return null;
  }

  try {
    const usuarioSalvo = JSON.parse(salvo) as Partial<UsuarioAutenticado>;
    if (
      !usuarioSalvo ||
      typeof usuarioSalvo.id !== 'string' ||
      typeof usuarioSalvo.nome !== 'string' ||
      typeof usuarioSalvo.email !== 'string' ||
      typeof usuarioSalvo.matricula !== 'string' ||
      !ehPerfilValido(usuarioSalvo.perfil) ||
      usuarioSalvo.id !== payload.sub ||
      usuarioSalvo.perfil !== payload.perfil
    ) {
      limparSessaoArmazenada();
      return null;
    }

    return {
      id: usuarioSalvo.id,
      nome: usuarioSalvo.nome,
      email: usuarioSalvo.email,
      matricula: usuarioSalvo.matricula,
      perfil: payload.perfil,
    };
  } catch {
    limparSessaoArmazenada();
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(() => carregarSessaoValida());

  const encerrarSessao = useCallback(() => {
    limparSessaoArmazenada();
    setUsuario(null);
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      limparSessaoArmazenada();
      setUsuario(null);
    }

    function handleStorage() {
      setUsuario(carregarSessaoValida());
    }

    window.addEventListener(EVENTO_NAO_AUTORIZADO, handleUnauthorized);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(EVENTO_NAO_AUTORIZADO, handleUnauthorized);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const valor = useMemo<AuthContextValue>(
    () => ({
      usuario,
      autenticado: Boolean(usuario),
      registrarSessao(token: string, novoUsuario: UsuarioAutenticado) {
        const payload = decodificarTokenJwt(token);
        if (
          !payload ||
          !ehPerfilValido(novoUsuario.perfil) ||
          payload.sub !== novoUsuario.id ||
          payload.perfil !== novoUsuario.perfil
        ) {
          limparSessaoArmazenada();
          setUsuario(null);
          return;
        }
        salvarToken(token);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(novoUsuario));
        setUsuario(novoUsuario);
      },
      encerrarSessao,
      possuiPerfil(...perfis: PerfilUsuario[]) {
        if (!usuario || !ehPerfilValido(usuario.perfil)) {
          return false;
        }
        return perfis.includes(usuario.perfil);
      },
      rotaInicialPorPerfil,
    }),
    [usuario, encerrarSessao],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return ctx;
}
