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
import { Perfil } from '../../../core/domain/entities/Usuario';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { obterSolicitanteAutenticado } from './AuthMiddleware';

/**
 * Adaptador de Entrada REST (Driving Adapter) para Gestão Acadêmica:
 * POST/GET /usuarios, POST/GET /turmas, GET /professores/me/turmas
 * e POST/GET /matriculas (RF03 a RF07, RF09).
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
      const solicitante = obterSolicitanteAutenticado(req);
      const resultado = await this.cadastrarUsuario.executar(req.body, solicitante);
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getUsuarios = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const perfil = req.query.perfil as Perfil | undefined;
      const resultado = await this.listarUsuarios.executar(perfil, solicitante);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public postTurma = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const body = req.body as Partial<CriarTurmaInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError(
          'Informe código, disciplina, período letivo e professor titular responsável.',
          'VALIDATION_ERROR',
        );
      }

      const resultado = await this.criarTurma.executar(
        {
          codigo: typeof body.codigo === 'string' ? body.codigo : '',
          disciplina: typeof body.disciplina === 'string' ? body.disciplina : '',
          periodoLetivo: typeof body.periodoLetivo === 'string' ? body.periodoLetivo : '',
          professorId: typeof body.professorId === 'string' ? body.professorId : '',
        },
        solicitante,
      );

      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getTurmas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const resultado = await this.consultarTurmas.executar({
        solicitanteId: solicitante.id,
        perfil: solicitante.perfil,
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
      const solicitante = obterSolicitanteAutenticado(req);
      const resultado = await this.listarTurmasProfessor.executar(solicitante.id, solicitante);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public postMatricula = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const body = req.body as Partial<MatricularAlunoInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError('Informe alunoId e turmaId para efetivar a matrícula.');
      }

      const resultado = await this.matricularAluno.executar(
        {
          alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
          turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
        },
        solicitante,
      );
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getMatriculas = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const resultado = await this.listarMatriculas.executar(solicitante);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };
}
