import { FormEvent, useState } from 'react';
import { cadastrarUsuario } from '../../services/usuarioService';
import { UsuarioResumo } from '../../types';
import { mapearMensagemErro } from '../../utils/erros';
import { AlertBanner } from '../ui/AlertBanner';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { TextField } from '../ui/TextField';

interface CadastroUsuarioModalProps {
  perfilInicial: 'ALUNO' | 'PROFESSOR';
  onCadastrado: (usuario: UsuarioResumo) => void;
  onFechar: () => void;
}

export function CadastroUsuarioModal({ perfilInicial, onCadastrado, onFechar }: CadastroUsuarioModalProps) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviarCadastro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (salvando) return;

    const dados = new FormData(event.currentTarget);
    const perfil = dados.get('perfil');
    if (perfil !== 'ALUNO' && perfil !== 'PROFESSOR') return;

    setSalvando(true);
    setErro(null);
    try {
      const usuario = await cadastrarUsuario({
        perfil,
        nome: String(dados.get('nome') ?? '').trim(),
        email: String(dados.get('email') ?? '').trim(),
        matricula: String(dados.get('matricula') ?? '').trim(),
        senha: String(dados.get('senha') ?? ''),
      });
      onCadastrado(usuario);
    } catch (err) {
      setErro(mapearMensagemErro(err));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal
      titulo="Novo usuário"
      tituloId="modal-cadastro-usuario-titulo"
      bloqueado={salvando}
      onFechar={onFechar}
    >
      <form id="cadastro-usuario" onSubmit={enviarCadastro}>
        <div className="modal-body">
          {erro && <AlertBanner message={erro} />}
          <TextField
            id="cadastro-nome"
            name="nome"
            label="Nome completo"
            type="text"
            data-modal-autofocus
            required
            disabled={salvando}
          />
          <TextField
            id="cadastro-email"
            name="email"
            label="E-mail"
            type="email"
            required
            disabled={salvando}
          />
          <div className="form-row-2">
            <TextField
              id="cadastro-matricula"
              name="matricula"
              label="Matrícula / Documento"
              type="text"
              required
              disabled={salvando}
            />
            <div className="form-field">
              <label htmlFor="cadastro-perfil">Perfil</label>
              <select id="cadastro-perfil" name="perfil" defaultValue={perfilInicial} disabled={salvando}>
                <option value="ALUNO">Aluno</option>
                <option value="PROFESSOR">Professor</option>
              </select>
            </div>
          </div>
          <TextField
            id="cadastro-senha"
            name="senha"
            label="Senha inicial"
            type="password"
            autoComplete="new-password"
            required
            disabled={salvando}
          />
        </div>
        <div className="modal-footer">
          <Button type="button" variant="secondary" onClick={onFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={salvando}>
            {salvando ? 'Cadastrando...' : 'Cadastrar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
