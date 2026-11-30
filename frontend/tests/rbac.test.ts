import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  decodificarTokenJwt,
  ehPerfilValido,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../src/services/api';
import {
  AuthProvider,
  carregarSessaoValida,
  rotaInicialPorPerfil,
} from '../src/contexts/AuthContext';
import { ProtectedRoute } from '../src/components/ProtectedRoute';
import { AppLayout } from '../src/components/AppLayout';
import { obterItensMenuPorPerfil } from '../src/components/layout/Topbar';
import { PerfilUsuario, UsuarioAutenticado } from '../src/types';

function criarStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

function criarJwtMock(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.assinatura`;
}

function configurarGlobaisBrowser() {
  const storage = criarStorageMock();
  (globalThis as unknown as { localStorage: Storage }).localStorage = storage as unknown as Storage;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
  return storage;
}

test('decodificarTokenJwt valida payload, perfil e expiracao', () => {
  const expFuturo = Math.floor(Date.now() / 1000) + 3600;
  const expPassado = Math.floor(Date.now() / 1000) - 60;

  const valido = criarJwtMock({ sub: 'u1', email: 'a@b.com', perfil: 'ADMIN', exp: expFuturo });
  const decodificado = decodificarTokenJwt(valido);
  assert.deepEqual(decodificado, {
    sub: 'u1',
    email: 'a@b.com',
    perfil: 'ADMIN',
    exp: expFuturo,
  });

  const expirado = criarJwtMock({ sub: 'u1', email: 'a@b.com', perfil: 'ADMIN', exp: expPassado });
  assert.equal(decodificarTokenJwt(expirado), null);

  const perfilDesconhecido = criarJwtMock({
    sub: 'u1',
    email: 'a@b.com',
    perfil: 'CONVIDADO',
    exp: expFuturo,
  });
  assert.equal(decodificarTokenJwt(perfilDesconhecido), null);

  assert.equal(decodificarTokenJwt('invalido'), null);
  assert.equal(ehPerfilValido('PROFESSOR'), true);
  assert.equal(ehPerfilValido('OUTRO'), false);
});

test('carregarSessaoValida bloqueia adulteracao de perfil no localStorage e token expirado', () => {
  const storage = configurarGlobaisBrowser();
  const expFuturo = Math.floor(Date.now() / 1000) + 3600;
  const expPassado = Math.floor(Date.now() / 1000) - 60;

  const usuarioAluno: UsuarioAutenticado = {
    id: 'aluno-1',
    nome: 'Ana',
    email: 'ana@escola.edu.br',
    matricula: '2026001',
    perfil: 'ALUNO',
  };

  storage.setItem(
    TOKEN_STORAGE_KEY,
    criarJwtMock({ sub: 'aluno-1', email: 'ana@escola.edu.br', perfil: 'ALUNO', exp: expFuturo }),
  );
  storage.setItem(USER_STORAGE_KEY, JSON.stringify({ ...usuarioAluno, perfil: 'ADMIN' }));
  assert.equal(carregarSessaoValida(), null);
  assert.equal(storage.getItem(TOKEN_STORAGE_KEY), null);

  storage.setItem(
    TOKEN_STORAGE_KEY,
    criarJwtMock({ sub: 'aluno-1', email: 'ana@escola.edu.br', perfil: 'ALUNO', exp: expPassado }),
  );
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(usuarioAluno));
  assert.equal(carregarSessaoValida(), null);

  storage.setItem(
    TOKEN_STORAGE_KEY,
    criarJwtMock({ sub: 'aluno-1', email: 'ana@escola.edu.br', perfil: 'ALUNO', exp: expFuturo }),
  );
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(usuarioAluno));
  assert.deepEqual(carregarSessaoValida(), usuarioAluno);
});

test('rotaInicialPorPerfil e obterItensMenuPorPerfil respeitam cada perfil', () => {
  assert.equal(rotaInicialPorPerfil('ADMIN'), '/admin/turmas');
  assert.equal(rotaInicialPorPerfil('PROFESSOR'), '/professor/turmas');
  assert.equal(rotaInicialPorPerfil('ALUNO'), '/aluno/boletim');
  assert.equal(rotaInicialPorPerfil('INVALIDO' as PerfilUsuario), '/login');

  assert.deepEqual(
    obterItensMenuPorPerfil('ADMIN').map((i) => i.caminho),
    ['/admin/usuarios', '/admin/turmas', '/admin/matriculas'],
  );
  assert.deepEqual(
    obterItensMenuPorPerfil('PROFESSOR').map((i) => i.caminho),
    ['/professor/turmas', '/professor/notas'],
  );
  assert.deepEqual(
    obterItensMenuPorPerfil('ALUNO').map((i) => i.caminho),
    ['/aluno/turmas', '/aluno/boletim'],
  );
  assert.deepEqual(obterItensMenuPorPerfil(null), []);
});

test('ProtectedRoute e AppLayout permitem rota autorizada e bloqueiam perfil sem permissao', () => {
  const storage = configurarGlobaisBrowser();
  const expFuturo = Math.floor(Date.now() / 1000) + 3600;

  const professor: UsuarioAutenticado = {
    id: 'prof-1',
    nome: 'Prof. Carlos',
    email: 'prof@escola.edu.br',
    matricula: 'PROF001',
    perfil: 'PROFESSOR',
  };

  storage.setItem(
    TOKEN_STORAGE_KEY,
    criarJwtMock({ sub: 'prof-1', email: 'prof@escola.edu.br', perfil: 'PROFESSOR', exp: expFuturo }),
  );
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(professor));

  function renderizarRota(rotaInicial: string | { pathname: string; state?: unknown }) {
    return renderToStaticMarkup(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(
          MemoryRouter,
          { initialEntries: [rotaInicial] },
          React.createElement(
            Routes,
            null,
            React.createElement(Route, {
              path: '/login',
              element: React.createElement('div', null, 'PAGINA_LOGIN'),
            }),
            React.createElement(
              Route,
              { element: React.createElement(ProtectedRoute) },
              React.createElement(
                Route,
                { element: React.createElement(AppLayout) },
                React.createElement(
                  Route,
                  { element: React.createElement(ProtectedRoute, { perfisPermitidos: ['ADMIN'] }) },
                  React.createElement(Route, {
                    path: '/admin/turmas',
                    element: React.createElement('div', null, 'PAGINA_ADMIN_TURMAS'),
                  }),
                ),
                React.createElement(
                  Route,
                  {
                    element: React.createElement(ProtectedRoute, {
                      perfisPermitidos: ['PROFESSOR'],
                    }),
                  },
                  React.createElement(Route, {
                    path: '/professor/turmas',
                    element: React.createElement('div', null, 'PAGINA_PROFESSOR_TURMAS'),
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  const htmlPermitido = renderizarRota('/professor/turmas');
  assert.match(htmlPermitido, /PAGINA_PROFESSOR_TURMAS/);
  assert.match(htmlPermitido, /Lançar Notas/);
  assert.match(htmlPermitido, /Professor/);
  assert.doesNotMatch(htmlPermitido, /Matrículas/);

  const htmlBloqueado = renderizarRota('/admin/turmas');
  assert.doesNotMatch(htmlBloqueado, /PAGINA_ADMIN_TURMAS/);

  const htmlRedirecionadoComAlerta = renderizarRota({
    pathname: '/professor/turmas',
    state: { acessoNegado: true, rotaTentada: '/admin/turmas' },
  });
  assert.match(htmlRedirecionadoComAlerta, /PAGINA_PROFESSOR_TURMAS/);
  assert.match(htmlRedirecionadoComAlerta, /Acesso negado/);
  assert.match(htmlRedirecionadoComAlerta, /\/admin\/turmas/);

  storage.clear();
  const htmlSemSessao = renderizarRota('/professor/turmas');
  assert.doesNotMatch(htmlSemSessao, /PAGINA_PROFESSOR_TURMAS/);
  assert.doesNotMatch(htmlSemSessao, /Lançar Notas/);
  assert.match(renderizarRota('/login'), /PAGINA_LOGIN/);
});
