import { NextFunction, Request, Response } from 'express';
import {
  ConsultarBoletimPort,
  LancarNotaInput,
  LancarNotaPort,
} from '../../../core/ports/in';
import { DomainError } from '../../../core/domain/errors/DomainError';
import { obterSolicitanteAutenticado } from './AuthMiddleware';

/**
 * Adaptador de Entrada REST (Driving Adapter) para Avaliação e Notas:
 * POST/PUT /notas e GET /boletim (RF08, RF10).
 */
export class AvaliacaoController {
  constructor(
    private readonly lancarNota: LancarNotaPort,
    private readonly consultarBoletim: ConsultarBoletimPort,
  ) {}

  private extrairValorNota(raw: unknown): number {
    if (typeof raw === 'number') return raw;
    if (typeof raw === 'string' && raw.trim() !== '') {
      return Number(raw.replace(',', '.'));
    }
    return Number.NaN;
  }

  public postNota = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const solicitante = obterSolicitanteAutenticado(req);
      const body = req.body as Partial<LancarNotaInput> | undefined;
      if (!body || typeof body !== 'object') {
        throw new DomainError(
          'Informe turmaId, alunoId, avaliacao e valor para lançar a nota.',
          'VALIDATION_ERROR',
        );
      }

      const resultado = await this.lancarNota.executar(
        {
          professorAutenticadoId: solicitante.id,
          turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
          alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
          avaliacao: typeof body.avaliacao === 'string' ? body.avaliacao : '',
          valor: this.extrairValorNota(body.valor),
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
        throw new DomainError(
          'Informe turmaId, alunoId, avaliacao e valor para atualizar a nota.',
          'VALIDATION_ERROR',
        );
      }

      const notaId = typeof req.params.id === 'string' ? req.params.id : '';
      const resultado = await this.lancarNota.executar(
        {
          notaId,
          professorAutenticadoId: solicitante.id,
          turmaId: typeof body.turmaId === 'string' ? body.turmaId : '',
          alunoId: typeof body.alunoId === 'string' ? body.alunoId : '',
          avaliacao: typeof body.avaliacao === 'string' ? body.avaliacao : '',
          valor: this.extrairValorNota(body.valor),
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
