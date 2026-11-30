import cors from 'cors';
import express, { Express } from 'express';
import { DatabaseClient } from '../adapters/outbound/persistence/database';
import {
  SqlNotaRepository,
  TurmaRepositoryAdapter,
  UsuarioRepositoryAdapter,
} from '../adapters/outbound/persistence/repositories';
import { MatriculaRepositoryAdapter } from '../adapters/outbound/persistence/MatriculaRepositoryAdapter';
import { JwtBcryptAuthAdapter } from '../adapters/outbound/auth/JwtBcryptAuthAdapter';
import {
  AutenticarUsuarioUseCase,
  CadastrarUsuarioUseCase,
  ConsultarBoletimUseCase,
  ConsultarTurmasUseCase,
  CriarTurmaUseCase,
  LancarNotaUseCase,
  ListarMatriculasUseCase,
  ListarUsuariosUseCase,
  ListarTurmasProfessorUseCase,
  MatricularAlunoUseCase,
  ValidarTokenUseCase,
} from '../core/usecases';
import { garantirUsuariosIniciaisDev } from '../adapters/outbound/persistence/seed';
import { criarRotasApi } from '../adapters/inbound/http/routes';
import { errorHandler } from '../adapters/inbound/http/errorHandler';

export async function criarAplicacao(): Promise<{ app: Express; db: DatabaseClient }> {
  const db = new DatabaseClient();
  await db.initSchema();

  const authService = new JwtBcryptAuthAdapter();
  const usuarioRepo = new UsuarioRepositoryAdapter(db);
  const turmaRepo = new TurmaRepositoryAdapter(db);
  const matriculaRepo = new MatriculaRepositoryAdapter(db);
  const notaRepo = new SqlNotaRepository(db);

  await garantirUsuariosIniciaisDev(usuarioRepo, authService, turmaRepo);

  const autenticarUsuario = new AutenticarUsuarioUseCase(usuarioRepo, authService);
  const validarToken = new ValidarTokenUseCase(authService);
  const cadastrarUsuario = new CadastrarUsuarioUseCase(usuarioRepo, authService);
  const listarUsuarios = new ListarUsuariosUseCase(usuarioRepo);
  const criarTurma = new CriarTurmaUseCase(turmaRepo, usuarioRepo);
  const consultarTurmas = new ConsultarTurmasUseCase(turmaRepo, usuarioRepo);
  const listarTurmasProfessor = new ListarTurmasProfessorUseCase(
    turmaRepo,
    matriculaRepo,
    usuarioRepo,
    notaRepo,
  );
  const matricularAluno = new MatricularAlunoUseCase(usuarioRepo, turmaRepo, matriculaRepo);
  const listarMatriculas = new ListarMatriculasUseCase(matriculaRepo, turmaRepo, usuarioRepo);
  const lancarNota = new LancarNotaUseCase(notaRepo, turmaRepo, matriculaRepo);
  const consultarBoletim = new ConsultarBoletimUseCase(turmaRepo, notaRepo);

  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : true;
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      servico: 'sge-backend',
      arquitetura: 'hexagonal',
      banco: db.driver,
    });
  });

  app.use(
    criarRotasApi({
      validarToken,
      autenticarUsuario,
      cadastrarUsuario,
      listarUsuarios,
      criarTurma,
      consultarTurmas,
      listarTurmasProfessor,
      matricularAluno,
      listarMatriculas,
      lancarNota,
      consultarBoletim,
    }),
  );

  app.use(errorHandler);

  return { app, db };
}
