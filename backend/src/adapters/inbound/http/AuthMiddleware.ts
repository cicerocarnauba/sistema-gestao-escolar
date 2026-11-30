import { NextFunction, Request, RequestHandler, Response } from 'express';
import { PerfilUsuario } from '../../../core/domain/entities/Usuario';
import { ehPerfilValido } from '../../../core/domain/services/AutorizacaoService';
import { SolicitanteAutenticado, ValidarTokenPort } from '../../../core/ports/in';
import { TokenPayload } from '../../../core/ports/out';
import { DomainError } from '../../../core/domain/errors/DomainError';

declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

export function obterSolicitanteAutenticado(req: Request): SolicitanteAutenticado {
  if (!req.usuario || typeof req.usuario.sub !== 'string' || !req.usuario.sub.trim()) {
    throw new DomainError('Usuário não autenticado.', 'UNAUTHORIZED');
  }
  if (!ehPerfilValido(req.usuario.perfil)) {
    throw new DomainError('Perfil de usuário inválido.', 'UNAUTHORIZED');
  }
  return {
    id: req.usuario.sub.trim(),
    perfil: req.usuario.perfil,
  };
}

/**
 * Middleware de autenticação Bearer JWT e controle de acesso por perfil (RF02).
 */
export class AuthMiddleware {
  constructor(private readonly validarToken: ValidarTokenPort) {}

  autenticar = (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    const match = typeof header === 'string' ? /^Bearer\s+(.+)$/i.exec(header.trim()) : null;
    if (!match) {
      next(new DomainError('Token de autenticação ausente.', 'UNAUTHORIZED'));
      return;
    }

    const token = match[1].trim();
    try {
      req.usuario = this.validarToken.executar(token);
      next();
    } catch (err) {
      next(err);
    }
  };

  exigirPerfis = (...perfisPermitidos: PerfilUsuario[]): RequestHandler => {
    return (req: Request, _res: Response, next: NextFunction): void => {
      if (!req.usuario) {
        next(new DomainError('Usuário não autenticado.', 'UNAUTHORIZED'));
        return;
      }
      if (!ehPerfilValido(req.usuario.perfil) || !perfisPermitidos.includes(req.usuario.perfil)) {
        next(new DomainError('Acesso negado para o perfil atual (RF02).', 'FORBIDDEN'));
        return;
      }
      next();
    };
  };
}
