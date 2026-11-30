import crypto from 'node:crypto';
import { Aluno, Professor } from '../domain/entities/Usuario';
import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  CadastrarUsuarioInput,
  CadastrarUsuarioPort,
  SolicitanteAutenticado,
  UsuarioResumoOutput,
} from '../ports/in';
import { AuthServicePort, UsuarioRepoPort } from '../ports/out';

export class CadastrarUsuarioUseCase implements CadastrarUsuarioPort {
  constructor(
    private readonly usuarioRepo: UsuarioRepoPort,
    private readonly authService: AuthServicePort,
  ) {}

  async executar(
    input: CadastrarUsuarioInput,
    solicitante: SolicitanteAutenticado,
  ): Promise<UsuarioResumoOutput> {
    validarSolicitante(solicitante, ['ADMIN']);
    const nome = typeof input?.nome === 'string' ? input.nome.trim() : '';
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const matricula = typeof input?.matricula === 'string' ? input.matricula.trim() : '';
    const senha = typeof input?.senha === 'string' ? input.senha : '';
    const perfil = input?.perfil;

    if (!nome || !email || !matricula || !senha) {
      throw new DomainError(
        'Nome, e-mail, documento/matrícula, senha e perfil são obrigatórios.',
        'VALIDATION_ERROR',
      );
    }

    if (perfil !== 'ALUNO' && perfil !== 'PROFESSOR') {
      throw new DomainError(
        'O cadastro permite somente os perfis ALUNO ou PROFESSOR.',
        'VALIDATION_ERROR',
      );
    }

    if (!email.includes('@')) {
      throw new DomainError('E-mail inválido.', 'VALIDATION_ERROR');
    }

    const existenteEmail = await this.usuarioRepo.buscarPorEmailOuMatricula(email);
    if (existenteEmail) {
      throw new DomainError('Já existe um usuário com este e-mail.', 'CONFLICT');
    }

    const existenteMatricula = await this.usuarioRepo.buscarPorEmailOuMatricula(matricula);
    if (existenteMatricula) {
      throw new DomainError('Já existe um usuário com este documento/matrícula.', 'CONFLICT');
    }

    const senhaHash = await this.authService.gerarHashSenha(senha);
    const dados = {
      id: crypto.randomUUID(),
      nome,
      email,
      matricula,
      senhaHash,
    };
    const usuario = perfil === 'ALUNO' ? new Aluno(dados) : new Professor(dados);

    await this.usuarioRepo.salvar(usuario);

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      matricula: usuario.matricula,
      perfil: usuario.perfil,
    };
  }
}
