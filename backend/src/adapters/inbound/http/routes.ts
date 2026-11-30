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

  // RF01 — POST /auth/login
  router.post('/auth/login', authController.login);

  // RF03 & RF06 — POST /usuarios | GET /usuarios
  router.post('/usuarios', autenticar, exigirPerfis('ADMIN'), academicoController.postUsuario);
  router.get('/usuarios', autenticar, exigirPerfis('ADMIN'), academicoController.getUsuarios);

  // RF04, RF06, RF07, RF09 — POST /turmas | GET /turmas
  router.post('/turmas', autenticar, exigirPerfis('ADMIN'), academicoController.postTurma);
  router.get(
    '/turmas',
    autenticar,
    exigirPerfis('ADMIN', 'PROFESSOR', 'ALUNO'),
    academicoController.getTurmas,
  );

  // RF07 — GET /professores/me/turmas
  router.get(
    '/professores/me/turmas',
    autenticar,
    exigirPerfis('PROFESSOR'),
    academicoController.getTurmasProfessor,
  );

  // RF05 — POST /matriculas
  router.post('/matriculas', autenticar, exigirPerfis('ADMIN'), academicoController.postMatricula);
  router.get('/matriculas', autenticar, exigirPerfis('ADMIN'), academicoController.getMatriculas);

  // RF08 — POST /notas | PUT /notas/:id
  router.post('/notas', autenticar, exigirPerfis('PROFESSOR'), async (req, res, next) => {
    try {
      const resultado = await deps.lancarNota.executar({
        ...req.body,
        professorAutenticadoId: req.usuario!.sub,
      });
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  });

  router.put('/notas/:id', autenticar, exigirPerfis('PROFESSOR'), async (req, res, next) => {
    try {
      const resultado = await deps.lancarNota.executar({
        ...req.body,
        notaId: req.params.id,
        professorAutenticadoId: req.usuario!.sub,
      });
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  });

  // RF10 — GET /boletim
  router.get('/boletim', autenticar, exigirPerfis('ALUNO'), async (req, res, next) => {
    try {
      const resultado = await deps.consultarBoletim.executar(req.usuario!.sub);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
