import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import { criarAplicacao } from '../src/main/app';
import { JwtBcryptAuthAdapter } from '../src/adapters/outbound/auth/JwtBcryptAuthAdapter';
import {
  MatriculaRepositoryAdapter,
  TurmaRepositoryAdapter,
  UsuarioRepositoryAdapter,
} from '../src/adapters/outbound/persistence/repositories';
import { ValidarTokenUseCase } from '../src/core/usecases/ValidarTokenUseCase';
import {
  CadastrarUsuarioUseCase,
  ConsultarTurmasUseCase,
  LancarNotaUseCase,
  ListarTurmasProfessorUseCase,
  ListarUsuariosUseCase,
} from '../src/core/usecases';
import { CriarTurmaUseCase } from '../src/core/usecases/CriarTurmaUseCase';
import { MatricularAlunoUseCase } from '../src/core/usecases/MatricularAlunoUseCase';
import { ListarMatriculasUseCase } from '../src/core/usecases/ListarMatriculasUseCase';
import { ConsultarBoletimUseCase } from '../src/core/usecases/ConsultarBoletimUseCase';
import { DomainError } from '../src/core/domain/errors/DomainError';
import { Perfil, Usuario } from '../src/core/domain/entities/Usuario';
import { Turma } from '../src/core/domain/entities/Turma';
import { Matricula } from '../src/core/domain/entities/Matricula';
import { Nota } from '../src/core/domain/entities/Nota';
import { Boletim } from '../src/core/domain/entities/Boletim';
import {
  MatriculaRepoPort,
  NotaRepoPort,
  TurmaRepoPort,
  UsuarioRepoPort,
} from '../src/core/ports/out';
import { ItemBoletimOutput, NotaOutput, SolicitanteAutenticado, TurmaProfessorOutput } from '../src/core/ports/in';

function criarRepositoriosEmMemoria() {
  const usuarios: Usuario[] = [
    new Usuario({
      id: 'admin-1',
      nome: 'Admin',
      email: 'admin@teste.com',
      matricula: 'ADM1',
      senhaHash: 'hash',
      perfil: 'ADMIN',
    }),
    new Usuario({
      id: 'prof-1',
      nome: 'Professor 1',
      email: 'prof1@teste.com',
      matricula: 'PROF1',
      senhaHash: 'hash',
      perfil: 'PROFESSOR',
    }),
    new Usuario({
      id: 'prof-2',
      nome: 'Professor 2',
      email: 'prof2@teste.com',
      matricula: 'PROF2',
      senhaHash: 'hash',
      perfil: 'PROFESSOR',
    }),
    new Usuario({
      id: 'aluno-1',
      nome: 'Aluno 1',
      email: 'aluno1@teste.com',
      matricula: 'ALU1',
      senhaHash: 'hash',
      perfil: 'ALUNO',
    }),
    new Usuario({
      id: 'aluno-2',
      nome: 'Aluno 2',
      email: 'aluno2@teste.com',
      matricula: 'ALU2',
      senhaHash: 'hash',
      perfil: 'ALUNO',
    }),
  ];

  const turmas: Turma[] = [
    new Turma({
      id: 'turma-1',
      codigo: 'ES001',
      disciplina: 'Arquitetura',
      periodoLetivo: '2026.2',
      professorId: 'prof-1',
    }),
    new Turma({
      id: 'turma-2',
      codigo: 'ES002',
      disciplina: 'Qualidade',
      periodoLetivo: '2026.2',
      professorId: 'prof-2',
    }),
  ];

  const matriculas: Matricula[] = [
    new Matricula({
      id: 'mat-1',
      alunoId: 'aluno-1',
      turmaId: 'turma-1',
      ativa: true,
    }),
  ];

  const notas: Nota[] = [
    new Nota({
      id: 'nota-1',
      alunoId: 'aluno-1',
      turmaId: 'turma-1',
      avaliacao: 'AP1',
      valor: 8.5,
    }),
  ];

  const usuarioRepo: UsuarioRepoPort = {
    async salvar(u) {
      usuarios.push(u);
    },
    async buscarPorId(id) {
      return usuarios.find((u) => u.id === id) ?? null;
    },
    async buscarPorEmailOuMatricula(ident) {
      const n = ident.trim().toLowerCase();
      return (
        usuarios.find(
          (u) => u.email === n || u.matricula.toLowerCase() === n,
        ) ?? null
      );
    },
    async listar(perfil) {
      return perfil ? usuarios.filter((u) => u.perfil === perfil) : [...usuarios];
    },
  };

  const turmaRepo: TurmaRepoPort = {
    async salvar(t) {
      turmas.push(t);
    },
    async buscarPorId(id) {
      return turmas.find((t) => t.id === id) ?? null;
    },
    async buscarPorCodigo(codigo, periodo) {
      return (
        turmas.find((t) => t.codigo === codigo && t.periodoLetivo === periodo) ?? null
      );
    },
    async listarPorIds(ids) {
      return turmas.filter((turma) => ids.includes(turma.id));
    },
    async listarTodas() {
      return [...turmas];
    },
    async listarPorProfessor(professorId) {
      return turmas.filter((t) => t.professorId === professorId);
    },
    async listarPorAlunoMatriculado(alunoId) {
      const ids = new Set(
        matriculas.filter((m) => m.alunoId === alunoId && m.estaAtiva()).map((m) => m.turmaId),
      );
      return turmas.filter((t) => ids.has(t.id));
    },
  };

  const matriculaRepo: MatriculaRepoPort = {
    async salvar(m) {
      matriculas.push(m);
    },
    async atualizar(m) {
      const idx = matriculas.findIndex((item) => item.id === m.id);
      if (idx >= 0) matriculas[idx] = m;
    },
    async buscarPorAlunoETurma(alunoId, turmaId) {
      return (
        matriculas.find((m) => m.alunoId === alunoId && m.turmaId === turmaId) ?? null
      );
    },
    async listarPorTurma(turmaId) {
      return matriculas.filter((m) => m.turmaId === turmaId);
    },
    async listarPorAluno(alunoId) {
      return matriculas.filter((m) => m.alunoId === alunoId);
    },
    async listarTodas() {
      return [...matriculas];
    },
  };

  const notaRepo: NotaRepoPort = {
    async salvar(n) {
      notas.push(n);
    },
    async atualizar(n) {
      const idx = notas.findIndex((item) => item.id === n.id);
      if (idx >= 0) notas[idx] = n;
    },
    async buscarPorId(id) {
      return notas.find((n) => n.id === id) ?? null;
    },
    async listarPorAlunoETurma(alunoId, turmaId) {
      return notas.filter((n) => n.alunoId === alunoId && n.turmaId === turmaId);
    },
    async listarPorAluno(alunoId) {
      return notas.filter((n) => n.alunoId === alunoId);
    },
    async listarPorTurma(turmaId) {
      return notas.filter((n) => n.turmaId === turmaId);
    },
  };

  return { usuarioRepo, turmaRepo, matriculaRepo, notaRepo };
}

test('ValidarTokenUseCase rejeita token ausente, invalido ou com perfil desconhecido', () => {
  const authService = new JwtBcryptAuthAdapter(4);
  const validarToken = new ValidarTokenUseCase(authService);

  assert.throws(
    () => validarToken.executar(''),
    (err: unknown) => err instanceof DomainError && err.code === 'UNAUTHORIZED',
  );

  assert.throws(
    () => validarToken.executar('token-invalido'),
    (err: unknown) => err instanceof DomainError && err.code === 'UNAUTHORIZED',
  );

  const tokenPerfilInvalido = jwt.sign(
    { sub: 'u1', email: 'u1@teste.com', perfil: 'VISITANTE' },
    process.env.JWT_SECRET || 'sge-dev-secret-change-in-prod',
  );
  assert.throws(
    () => validarToken.executar(tokenPerfilInvalido),
    (err: unknown) => err instanceof DomainError && err.code === 'UNAUTHORIZED',
  );

  const tokenValido = authService.gerarToken({
    sub: 'admin-1',
    email: 'admin@teste.com',
    perfil: 'ADMIN',
  });
  const payload = validarToken.executar(tokenValido);
  assert.equal(payload.sub, 'admin-1');
  assert.equal(payload.perfil, 'ADMIN');
});

test('Casos de uso administrativos exigem perfil ADMIN no dominio', async () => {
  const { usuarioRepo, turmaRepo, matriculaRepo } = criarRepositoriosEmMemoria();
  const authService = new JwtBcryptAuthAdapter(4);

  const cadastrarUsuario = new CadastrarUsuarioUseCase(usuarioRepo, authService);
  const listarUsuarios = new ListarUsuariosUseCase(usuarioRepo);
  const criarTurma = new CriarTurmaUseCase(turmaRepo, usuarioRepo);
  const matricularAluno = new MatricularAlunoUseCase(usuarioRepo, turmaRepo, matriculaRepo);
  const listarMatriculas = new ListarMatriculasUseCase(matriculaRepo, turmaRepo, usuarioRepo);

  const admin: SolicitanteAutenticado = { id: 'admin-1', perfil: 'ADMIN' };
  const professor: SolicitanteAutenticado = { id: 'prof-1', perfil: 'PROFESSOR' };
  const aluno: SolicitanteAutenticado = { id: 'aluno-1', perfil: 'ALUNO' };
  const semSessao = undefined as unknown as SolicitanteAutenticado;

  await assert.rejects(
    () => listarUsuarios.executar(undefined, semSessao),
    (err: unknown) => err instanceof DomainError && err.code === 'UNAUTHORIZED',
  );

  for (const naoAdmin of [professor, aluno]) {
    await assert.rejects(
      () =>
        cadastrarUsuario.executar(
          {
            nome: 'Novo',
            email: 'novo@teste.com',
            matricula: 'N001',
            senha: '123',
            perfil: 'ALUNO',
          },
          naoAdmin,
        ),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );

    await assert.rejects(
      () => listarUsuarios.executar(undefined, naoAdmin),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );

    await assert.rejects(
      () =>
        criarTurma.executar(
          {
            codigo: 'ES003',
            disciplina: 'Testes',
            periodoLetivo: '2026.2',
            professorId: 'prof-1',
          },
          naoAdmin,
        ),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );

    await assert.rejects(
      () => matricularAluno.executar({ alunoId: 'aluno-2', turmaId: 'turma-1' }, naoAdmin),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );

    await assert.rejects(
      () => listarMatriculas.executar(naoAdmin),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );
  }

  const usuarios = await listarUsuarios.executar(undefined, admin);
  assert.equal(usuarios.length, 5);

  const novaTurma = await criarTurma.executar(
    {
      codigo: 'ES003',
      disciplina: 'Testes',
      periodoLetivo: '2026.2',
      professorId: 'prof-1',
    },
    admin,
  );
  assert.equal(novaTurma.codigo, 'ES003');

  const novaMatricula = await matricularAluno.executar(
    { alunoId: 'aluno-2', turmaId: 'turma-1' },
    admin,
  );
  assert.equal(novaMatricula.ativa, true);

  const listaMatriculas = await listarMatriculas.executar(admin);
  assert.equal(listaMatriculas.length, 2);
});

test('Casos de uso de professor e aluno impoem RBAC e isolamento por dono no dominio', async () => {
  const { usuarioRepo, turmaRepo, matriculaRepo, notaRepo } = criarRepositoriosEmMemoria();

  const consultarTurmas = new ConsultarTurmasUseCase(turmaRepo, usuarioRepo);
  const listarTurmasProfessor = new ListarTurmasProfessorUseCase(
    turmaRepo,
    matriculaRepo,
    usuarioRepo,
    notaRepo,
  );
  const lancarNota = new LancarNotaUseCase(notaRepo, turmaRepo, matriculaRepo);
  const consultarBoletim = new ConsultarBoletimUseCase(matriculaRepo, turmaRepo, notaRepo);

  const admin: SolicitanteAutenticado = { id: 'admin-1', perfil: 'ADMIN' };
  const prof1: SolicitanteAutenticado = { id: 'prof-1', perfil: 'PROFESSOR' };
  const prof2: SolicitanteAutenticado = { id: 'prof-2', perfil: 'PROFESSOR' };
  const aluno1: SolicitanteAutenticado = { id: 'aluno-1', perfil: 'ALUNO' };

  assert.equal((await consultarTurmas.executar({ solicitanteId: 'admin-1', perfil: 'ADMIN' })).length, 2);
  assert.equal((await consultarTurmas.executar({ solicitanteId: 'prof-1', perfil: 'PROFESSOR' })).length, 1);
  assert.equal((await consultarTurmas.executar({ solicitanteId: 'aluno-1', perfil: 'ALUNO' })).length, 1);

  await assert.rejects(
    () =>
      consultarTurmas.executar({
        solicitanteId: 'x',
        perfil: 'INVALIDO' as Perfil,
      }),
    (err: unknown) => err instanceof DomainError && err.code === 'UNAUTHORIZED',
  );

  assert.equal((await listarTurmasProfessor.executar('prof-1', prof1)).length, 1);

  await assert.rejects(
    () => listarTurmasProfessor.executar('prof-1', prof2),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );
  await assert.rejects(
    () => listarTurmasProfessor.executar('prof-1', admin),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );
  await assert.rejects(
    () => listarTurmasProfessor.executar('prof-1', aluno1),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );

  for (const bloqueado of [admin, aluno1, prof2]) {
    await assert.rejects(
      () =>
        lancarNota.executar(
          {
            professorAutenticadoId: bloqueado.id,
            turmaId: 'turma-1',
            alunoId: 'aluno-1',
            avaliacao: 'AP2',
            valor: 9,
          },
          bloqueado,
        ),
      (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
    );
  }

  const notaLancada = await lancarNota.executar(
    {
      professorAutenticadoId: 'prof-1',
      turmaId: 'turma-1',
      alunoId: 'aluno-1',
      avaliacao: 'AP2',
      valor: 9,
    },
    prof1,
  );
  assert.equal(notaLancada.valor, 9);

  const boletim = await consultarBoletim.executar('aluno-1', aluno1);
  assert.equal(boletim.length, 1);

  await assert.rejects(
    () => consultarBoletim.executar('aluno-2', aluno1),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );
  await assert.rejects(
    () => consultarBoletim.executar('aluno-1', prof1),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );
  await assert.rejects(
    () => consultarBoletim.executar('aluno-1', admin),
    (err: unknown) => err instanceof DomainError && err.code === 'FORBIDDEN',
  );
});

test('RN05 aprova uma média decimal exatamente igual a 7,0', () => {
  const boletim = Boletim.calcular('turma-1', [6.1, 9.95, 4.95]);
  assert.equal(boletim.media, 7);
  assert.equal(boletim.situacao, 'APROVADO');
});

test('RN05 reprova quando a média exata fica entre 7 e o número representável anterior', () => {
  const boletim = Boletim.calcular('turma-1', [6.999999999999999, 7]);
  assert.equal(boletim.media, 6.999999999999999);
  assert.equal(boletim.situacao, 'REPROVADO');
});

test('Rotas HTTP aplicam RBAC e as regras de matrícula, notas e boletim', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sge-rbac-test-'));
  const oldDbClient = process.env.DB_CLIENT;
  const oldSqlitePath = process.env.SQLITE_PATH;
  const oldSeed = process.env.SEED_DEV_USERS;

  process.env.DB_CLIENT = 'sqlite';
  process.env.SQLITE_PATH = path.join(tempDir, 'test.sqlite');
  process.env.SEED_DEV_USERS = 'true';

  const { app, db } = await criarAplicacao();
  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Endereco de servidor invalido');
    }
    const baseUrl = `http://127.0.0.1:${address.port}`;

    async function request(
      method: string,
      urlPath: string,
      token?: string,
      body?: unknown,
    ) {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const res = await fetch(`${baseUrl}${urlPath}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      return { status: res.status, json };
    }

    async function login(identificador: string, senha: string) {
      const res = await request('POST', '/auth/login', undefined, { identificador, senha });
      assert.equal(res.status, 200);
      return res.json as { token: string; usuario: { id: string; perfil: Perfil } };
    }

    for (const [method, endpoint] of [
      ['GET', '/usuarios'],
      ['POST', '/usuarios'],
      ['GET', '/turmas'],
      ['POST', '/turmas'],
      ['GET', '/professores/me/turmas'],
      ['GET', '/matriculas'],
      ['POST', '/matriculas'],
      ['POST', '/notas'],
      ['PUT', '/notas/123'],
      ['GET', '/boletim'],
    ] as const) {
      const semToken = await request(method, endpoint);
      assert.equal(semToken.status, 401, `${method} ${endpoint} sem token deve retornar 401`);

      const tokenInvalido = await request(method, endpoint, 'jwt.invalido.aqui');
      assert.equal(
        tokenInvalido.status,
        401,
        `${method} ${endpoint} token invalido deve retornar 401`,
      );
    }

    const adminLogin = await login('admin@email.com', 'adminadmin');
    const profLogin = await login('professor@escola.edu.br', '123456');
    const alunoLogin = await login('2026001', '123456');

    const outroProfRes = await request('POST', '/usuarios', adminLogin.token, {
      nome: 'Prof Outro',
      email: 'outroprof@escola.edu.br',
      matricula: 'PROF002',
      senha: '123456',
      perfil: 'PROFESSOR',
    });
    assert.equal(outroProfRes.status, 201);
    assert.equal('senhaHash' in outroProfRes.json, false);
    const outroProfLogin = await login('outroprof@escola.edu.br', '123456');

    const turmasAdmin = await request('GET', '/turmas', adminLogin.token);
    assert.equal(turmasAdmin.status, 200);
    const turmaId = (turmasAdmin.json as Array<{ id: string }>)[0].id;

    const alunoId = alunoLogin.usuario.id;
    const vinculo = { alunoId, turmaId };
    const matriculaRes = await request('POST', '/matriculas', adminLogin.token, vinculo);
    assert.equal(matriculaRes.status, 201);
    assert.equal((await request('POST', '/matriculas', adminLogin.token, vinculo)).status, 409);

    const boletimSemNotas = await request('GET', '/boletim', alunoLogin.token);
    const [itemSemNotas] = boletimSemNotas.json as ItemBoletimOutput[];
    assert.equal(boletimSemNotas.status, 200);
    assert.equal(itemSemNotas.media, null);
    assert.equal(itemSemNotas.situacao, 'EM_ANDAMENTO');
    assert.deepEqual(itemSemNotas.notas, []);

    assert.equal((await request('GET', '/usuarios', adminLogin.token)).status, 200);
    assert.equal((await request('GET', '/matriculas', adminLogin.token)).status, 200);
    assert.equal((await request('GET', '/professores/me/turmas', adminLogin.token)).status, 403);
    assert.equal(
      (
        await request('POST', '/notas', adminLogin.token, {
          turmaId,
          alunoId: alunoLogin.usuario.id,
          avaliacao: 'AP1',
          valor: 8,
        })
      ).status,
      403,
    );
    assert.equal((await request('GET', '/boletim', adminLogin.token)).status, 403);

    assert.equal((await request('GET', '/turmas', profLogin.token)).status, 200);
    assert.equal((await request('GET', '/professores/me/turmas', profLogin.token)).status, 200);
    assert.equal((await request('GET', '/usuarios', profLogin.token)).status, 403);
    assert.equal((await request('POST', '/usuarios', profLogin.token, {})).status, 403);
    assert.equal((await request('POST', '/turmas', profLogin.token, {})).status, 403);
    assert.equal((await request('GET', '/matriculas', profLogin.token)).status, 403);
    assert.equal((await request('POST', '/matriculas', profLogin.token, {})).status, 403);
    assert.equal((await request('GET', '/boletim', profLogin.token)).status, 403);

    const notaCriada = await request('POST', '/notas', profLogin.token, {
      turmaId,
      alunoId: alunoLogin.usuario.id,
      avaliacao: 'AP1',
      valor: 8.5,
    });
    assert.equal(notaCriada.status, 201);
    const notaId = (notaCriada.json as { id: string }).id;

    const notaInvalida = await request('PUT', `/notas/${notaId}`, profLogin.token, {
      ...vinculo,
      avaliacao: 'AP1 revisada',
      valor: 10.01,
    });
    assert.equal(notaInvalida.status, 400);
    const semAvaliacao = await request('PUT', `/notas/${notaId}`, profLogin.token, {
      ...vinculo,
      valor: 6.99,
    });
    assert.equal(semAvaliacao.status, 400);

    const notaEditada = await request('PUT', `/notas/${notaId}`, profLogin.token, {
      ...vinculo,
      avaliacao: 'AP1 revisada',
      valor: 6.99,
    });
    assert.equal(notaEditada.status, 200);
    assert.deepEqual(notaEditada.json, {
      id: notaId,
      ...vinculo,
      avaliacao: 'AP1 revisada',
      valor: 6.99,
    });

    const segundaNota = await request('POST', '/notas', profLogin.token, {
      ...vinculo,
      avaliacao: 'AP2',
      valor: 7,
    });
    assert.equal(segundaNota.status, 201);

    assert.equal(
      (
        await request('POST', '/notas', outroProfLogin.token, {
          turmaId,
          alunoId: alunoLogin.usuario.id,
          avaliacao: 'AP2',
          valor: 7.0,
        })
      ).status,
      403,
    );

    assert.equal((await request('GET', '/turmas', alunoLogin.token)).status, 200);
    const boletim = await request('GET', '/boletim', alunoLogin.token);
    const [item] = boletim.json as ItemBoletimOutput[];
    assert.equal(boletim.status, 200);
    assert.equal(item.media, 6.995);
    assert.equal(item.situacao, 'REPROVADO');
    assert.deepEqual(item.notas.map(({ valor }) => valor), [6.99, 7]);

    const turmasProfessor = await request('GET', '/professores/me/turmas', profLogin.token);
    const [turmaProfessor] = turmasProfessor.json as TurmaProfessorOutput[];
    assert.deepEqual(turmaProfessor.alunos.map(({ id }) => id), [alunoId]);
    assert.deepEqual(turmaProfessor.notas.map(({ id }) => id), [
      notaId,
      (segundaNota.json as NotaOutput).id,
    ]);

    const matriculaRepo = new MatriculaRepositoryAdapter(db);
    const matricula = await matriculaRepo.buscarPorAlunoETurma(alunoId, turmaId);
    assert.ok(matricula);
    matricula.encerrar();
    await matriculaRepo.atualizar(matricula);

    const notaEmMatriculaInativa = await request('PUT', `/notas/${notaId}`, profLogin.token, {
      ...vinculo,
      avaliacao: 'AP1',
      valor: 8,
    });
    assert.equal(notaEmMatriculaInativa.status, 400);
    assert.deepEqual((await request('GET', '/turmas', alunoLogin.token)).json, []);
    assert.deepEqual((await request('GET', '/boletim', alunoLogin.token)).json, []);
    const [turmaSemAlunos] = (await request('GET', '/professores/me/turmas', profLogin.token))
      .json as TurmaProfessorOutput[];
    assert.deepEqual(turmaSemAlunos.alunos, []);
    assert.deepEqual(turmaSemAlunos.notas, []);

    const reativacao = await request('POST', '/matriculas', adminLogin.token, vinculo);
    assert.equal(reativacao.status, 201);
    assert.deepEqual(reativacao.json, { id: matricula.id, ...vinculo, ativa: true });

    await matriculaRepo.atualizar(matricula);
    const matricularAluno = new MatricularAlunoUseCase(
      new UsuarioRepositoryAdapter(db),
      new TurmaRepositoryAdapter(db),
      matriculaRepo,
    );
    const admin = { id: adminLogin.usuario.id, perfil: adminLogin.usuario.perfil };
    const reativacoes = await Promise.allSettled([
      matricularAluno.executar(vinculo, admin),
      matricularAluno.executar(vinculo, admin),
    ]);
    assert.deepEqual(reativacoes.map(({ status }) => status).sort(), ['fulfilled', 'rejected']);
    const rejeitada = reativacoes.find((resultado) => resultado.status === 'rejected');
    assert.ok(rejeitada?.reason instanceof DomainError);
    assert.equal(rejeitada.reason.code, 'CONFLICT');
    assert.equal((await matriculaRepo.buscarPorAlunoETurma(alunoId, turmaId))?.id, matricula.id);

    assert.equal((await request('GET', '/usuarios', alunoLogin.token)).status, 403);
    assert.equal((await request('POST', '/usuarios', alunoLogin.token, {})).status, 403);
    assert.equal((await request('POST', '/turmas', alunoLogin.token, {})).status, 403);
    assert.equal((await request('GET', '/professores/me/turmas', alunoLogin.token)).status, 403);
    assert.equal((await request('GET', '/matriculas', alunoLogin.token)).status, 403);
    assert.equal((await request('POST', '/matriculas', alunoLogin.token, {})).status, 403);
    assert.equal((await request('POST', '/notas', alunoLogin.token, {})).status, 403);
    assert.equal((await request('PUT', `/notas/${notaId}`, alunoLogin.token, {})).status, 403);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    db.sqlite?.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
    process.env.DB_CLIENT = oldDbClient;
    process.env.SQLITE_PATH = oldSqlitePath;
    process.env.SEED_DEV_USERS = oldSeed;
  }
});
