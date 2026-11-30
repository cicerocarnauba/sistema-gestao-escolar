import { NextFunction, Request, Response } from 'express';
import {
  ConsultarBoletimPort,
  LancarNotaInput,
  LancarNotaPort,
} from '../../../core/ports/in';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { obterSolicitanteAutenticado } from './AuthMiddleware';

export class AvaliacaoController {
  constructor(
    private readonly lancarNota: LancarNotaPort,
    private readonly consultarBoletim: ConsultarBoletimPort,
  ) {}

  public postNota = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const body = req.body as Partial<LancarNotaInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError('Informe turmaId, alunoId, avaliacao e valor.', 'VALIDATION_ERROR');
      }

      const resultado = await this.lancarNota.executar(
        {
          professorAutenticadoId: solicitante.id,
          turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
          alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
          avaliacao: typeof body.avaliacao === 'string' ? body.avaliacao : '',
          valor: typeof body.valor === 'number' ? body.valor : Number.NaN,
        },
        solicitante,
      );
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public putNota = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const body = req.body as Partial<LancarNotaInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError('Informe turmaId, alunoId e valor.', 'VALIDATION_ERROR');
      }

      const notaId = typeof req.params.id === 'string' ? req.params.id : '';
      const resultado = await this.lancarNota.executar(
        {
          notaId,
          professorAutenticadoId: solicitante.id,
          turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
          alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
          avaliacao: typeof body.avaliacao === 'string' ? body.avaliacao : '',
          valor: typeof body.valor === 'number' ? body.valor : Number.NaN,
        },
        solicitante,
      );
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };

  public getBoletim = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const resultado = await this.consultarBoletim.executar(solicitante.id, solicitante);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  };
}
