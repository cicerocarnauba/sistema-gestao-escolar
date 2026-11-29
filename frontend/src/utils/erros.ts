import { ApiError } from '../services/api';

/** Traduz erros da API (códigos do errorHandler do backend) em mensagens claras. */
export function mapearMensagemErro(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 403 || err.codigo === 'FORBIDDEN') {
      return err.message || 'Você não tem permissão para realizar esta operação (RN02).';
    }
    if (err.status === 404 || err.codigo === 'NOT_FOUND') {
      return err.message || 'Registro não encontrado ou aluno sem matrícula ativa (RN04).';
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Não foi possível concluir a operação. Tente novamente.';
}
