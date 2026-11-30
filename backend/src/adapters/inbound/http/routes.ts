import { Router } from 'express';
import {
  AutenticarUsuarioPort,
  CadastrarUsuarioPort,
  ConsultarBoletimPort,
  ConsultarTurmasPort,
  CriarTurmaPort,
  LancarNotaPort,
  ListarMatriculasPort,
  ListarUsuariosPort,
  ListarTurmasProfessorPort,
  MatricularAlunoPort,
  ValidarTokenPort,
} from '../../../core/ports/in';
import { AuthMiddleware } from './AuthMiddleware';
import { AuthController } from './AuthController';
import { AcademicoController } from './AcademicoController';
import { AvaliacaoController } from './AvaliacaoController';

export interface HttpDependencies {
  validarToken: ValidarTokenPort;
  autenticarUsuario: AutenticarUsuarioPort;
  cadastrarUsuario: CadastrarUsuarioPort;
  listarUsuarios: ListarUsuariosPort;
  criarTurma: CriarTurmaPort;
  consultarTurmas: ConsultarTurmasPort;
  listarTurmasProfessor: ListarTurmasProfessorPort;
  matricularAluno: MatricularAlunoPort;
  listarMatriculas: ListarMatriculasPort;
  lancarNota: LancarNotaPort;
  consultarBoletim: ConsultarBoletimPort;
}

export function criarRotasApi(deps: HttpDependencies): Router {
  const router = Router();
  const authMiddleware = new AuthMiddleware(deps.validarToken);
  const { autenticar, exigirPerfis } = authMiddleware;
  const authController = new AuthController(deps.autenticarUsuario);
  const academicoController = new AcademicoController(
    deps.cadastrarUsuario,
    deps.listarUsuarios,
    deps.criarTurma,
    deps.consultarTurmas,
    deps.listarTurmasProfessor,
    deps.matricularAluno,
    deps.listarMatriculas,
  );
  const avaliacaoController = new AvaliacaoController(
    deps.lancarNota,
    deps.consultarBoletim,
  );

  router.post('/auth/login', authController.login);

  router.post('/usuarios', autenticar, exigirPerfis(['ADMIN']), academicoController.postUsuario);
  router.get('/usuarios', autenticar, exigirPerfis(['ADMIN']), academicoController.getUsuarios);

  router.post('/turmas', autenticar, exigirPerfis(['ADMIN']), academicoController.postTurma);
  router.get(
    '/turmas',
    autenticar,
    exigirPerfis(['ADMIN', 'PROFESSOR', 'ALUNO']),
    academicoController.getTurmas,
  );

  router.get(
    '/professores/me/turmas',
    autenticar,
    exigirPerfis(['PROFESSOR']),
    academicoController.getTurmasProfessor,
  );

  router.post('/matriculas', autenticar, exigirPerfis(['ADMIN']), academicoController.postMatricula);
  router.get('/matriculas', autenticar, exigirPerfis(['ADMIN']), academicoController.getMatriculas);

  router.post('/notas', autenticar, exigirPerfis(['PROFESSOR']), avaliacaoController.postNota);
  router.put('/notas/:id', autenticar, exigirPerfis(['PROFESSOR']), avaliacaoController.putNota);

  router.get('/boletim', autenticar, exigirPerfis(['ALUNO']), avaliacaoController.getBoletim);

  return router;
}
