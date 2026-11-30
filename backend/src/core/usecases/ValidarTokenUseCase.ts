import { ehPerfilValido } from '../domain/services/AutorizacaoService';
import { DomainError } from '../domain/errors/DomainError';
import { ValidarTokenPort } from '../ports/in';
import { AuthServicePort, TokenPayload } from '../ports/out';

export class ValidarTokenUseCase implements ValidarTokenPort {
  constructor(private readonly authService: AuthServicePort) {}

  executar(token: string): TokenPayload {
    if (!token || !token.trim()) {
      throw new DomainError('Token de autenticação ausente.', 'UNAUTHORIZED');
    }

    const payload = this.authService.verificarToken(token.trim());
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      !payload.sub.trim() ||
      typeof payload.email !== 'string' ||
      !ehPerfilValido(payload.perfil)
    ) {
      throw new DomainError('Token inválido ou perfil não reconhecido.', 'UNAUTHORIZED');
    }

    return {
      sub: payload.sub.trim(),
      email: payload.email,
      perfil: payload.perfil,
    };
  }
}
