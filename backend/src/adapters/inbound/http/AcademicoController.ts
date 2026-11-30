import { NextFunction, Request, Response } from 'express';
import {
  CadastrarUsuarioPort,
  ConsultarTurmasPort,
  CriarTurmaInput,
  CriarTurmaPort,
  ListarMatriculasPort,
  ListarTurmasProfessorPort,
  ListarUsuariosPort,
  MatricularAlunoInput,
  MatricularAlunoPort,
} from '../../../core/ports/in';
import { PerfilUsuario } from '../../../core/domain/entities/Usuario';
import { DomainError } from '../../../core/domain/errors/DomainError';

/**
 * Adaptador de Entrada REST (Driving Adapter) para Gestão Acadêmica:
 * POST/GET /usuarios, POST/GET /turmas e POST /matriculas (RF03 a RF07, RF09).
 */
export class AcademicoController {
  constructor(
    private readonly cadastrarUsuario: CadastrarUsuarioPort,
    private readonly listarUsuarios: ListarUsuariosPort,
    private readonly criarTurma: CriarTurmaPort,
    private readonly consultarTurmas: ConsultarTurmasPort,
    private readonly listarTurmasProfessor: ListarTurmasProfessorPort,
    private readonly matricularAluno: MatricularAlunoPort,
    private readonly listarMatriculas: ListarMatriculasPort,
  ) {}

  public postUsuario = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.cadastrarUsuario.executar(req.body);
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getUsuarios = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const perfil = req.query.perfil as PerfilUsuario | undefined;
      const resultado = await this.listarUsuarios.executar(perfil);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public postTurma = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as Partial<CriarTurmaInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError(
          'Informe código, disciplina, período letivo e professor titular responsável.',
          'VALIDATION_ERROR',
        );
      }

      const resultado = await this.criarTurma.executar({
        codigo: typeof body.codigo === 'string' ? body.codigo : '',
        disciplina: typeof body.disciplina === 'string' ? body.disciplina : '',
        periodoLetivo: typeof body.periodoLetivo === 'string' ? body.periodoLetivo : '',
        professorId: typeof body.professorId === 'string' ? body.professorId : '',
      });

      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getTurmas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.consultarTurmas.executar({
        solicitanteId: req.usuario!.sub,
        perfil: req.usuario!.perfil,
      });
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getTurmasProfessor = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const resultado = await this.listarTurmasProfessor.executar(req.usuario!.sub);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public postMatricula = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as Partial<MatricularAlunoInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError('Informe alunoId e turmaId para efetivar a matrícula.');
      }

      const resultado = await this.matricularAluno.executar({
        alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
        turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
      });
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getMatriculas = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const resultado = await this.listarMatriculas.executar();
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };
}
