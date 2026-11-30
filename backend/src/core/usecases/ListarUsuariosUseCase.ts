import { Perfil } from '../domain/entities/Usuario';
import { DomainError } from '../domain/errors/DomainError';
import { ehPerfilValido, validarSolicitante } from '../domain/services/AutorizacaoService';
import { ListarUsuariosPort, SolicitanteAutenticado, UsuarioResumoOutput } from '../ports/in';
import { UsuarioRepoPort } from '../ports/out';

export class ListarUsuariosUseCase implements ListarUsuariosPort {
  constructor(private readonly usuarioRepo: UsuarioRepoPort) {}

  async executar(
    filtroPerfil: Perfil | undefined,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput[]> {
    validarSolicitante(solicitante, ['ADMIN']);
    if (filtroPerfil !== undefined && !ehPerfilValido(filtroPerfil)) {
      throw new DomainError('Filtro de perfil inválido.', 'VALIDATION_ERROR');
    }

    const usuarios = await this.usuarioRepo.listar(filtroPerfil);
    return usuarios.map((u) => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      matricula: u.matricula,
      perfil: u.perfil,
    }));
  }
}
