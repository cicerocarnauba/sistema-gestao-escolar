import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import { listarUsuarios } from '../../services/usuarioService';
import { PerfilUsuario, UsuarioResumo } from '../../types';

const CLASSE_BADGE_PERFIL: Record<PerfilUsuario, string> = {
  ALUNO: 'badge-role badge-role-aluno',
  PROFESSOR: 'badge-role badge-role-professor',
  ADMIN: 'badge-role badge-role-admin',
};

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioResumo[]>([]);
  const [filtroPerfil, setFiltroPerfil] = useState<'' | PerfilUsuario>('');
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarUsuarios = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarUsuarios(filtroPerfil || undefined);
      setUsuarios(lista);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar a lista de usuários.',
      );
    } finally {
      setCarregando(false);
    }
  }, [filtroPerfil]);

  useEffect(() => {
    void carregarUsuarios();
  }, [carregarUsuarios]);

  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    return usuarios.filter((usuario) => {
      const correspondePerfil = !filtroPerfil || usuario.perfil === filtroPerfil;
      const correspondeBusca =
        !termo ||
        usuario.nome.toLocaleLowerCase('pt-BR').includes(termo) ||
        usuario.email.toLocaleLowerCase('pt-BR').includes(termo) ||
        usuario.matricula.toLocaleLowerCase('pt-BR').includes(termo);
      return correspondePerfil && correspondeBusca;
    });
  }, [busca, filtroPerfil, usuarios]);

  return (
    <section>
      <header className="page-header">
        <h1>Usuários</h1>
        <p>Listagem e consulta de alunos, professores e administradores cadastrados.</p>
      </header>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <MaterialIcon name="group" className="field-icon" />
              <span>Usuários Cadastrados</span>
            </h2>
            <p className="panel-subtitle">
              Filtre por perfil ou busque por nome, e-mail e matrícula.
            </p>
          </div>
          <div className="panel-actions">
            <span className="badge-count">
              {usuariosFiltrados.length}{' '}
              {usuariosFiltrados.length === 1 ? 'usuário' : 'usuários'}
            </span>
            <Button
              type="button"
              variant="secondary"
              icon="refresh"
              onClick={() => void carregarUsuarios()}
              disabled={carregando}
            >
              Atualizar
            </Button>
          </div>
        </div>

        <div className="form-row-2">
          <TextField
            id="buscaUsuario"
            name="buscaUsuario"
            label="Buscar usuário"
            icon="search"
            type="search"
            placeholder="Nome, e-mail ou matrícula"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />

          <div className="form-field">
            <label htmlFor="filtroPerfil" className="label-with-icon">
              <MaterialIcon name="filter_list" className="field-icon" />
              <span>Perfil</span>
            </label>
            <select
              id="filtroPerfil"
              name="filtroPerfil"
              value={filtroPerfil}
              onChange={(event) =>
                setFiltroPerfil(event.target.value as '' | PerfilUsuario)
              }
              disabled={carregando}
            >
              <option value="">Todos os perfis</option>
              <option value="ALUNO">Alunos (ALUNO)</option>
              <option value="PROFESSOR">Professores (PROFESSOR)</option>
              <option value="ADMIN">Administradores (ADMIN)</option>
            </select>
          </div>
        </div>

        {erro && <AlertBanner message={erro} variant="error" />}

        {carregando ? (
          <div className="empty-state">
            <p>Carregando usuários cadastrados...</p>
          </div>
        ) : erro ? null : usuariosFiltrados.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="search_off" className="field-icon" />
            <p>Nenhum usuário encontrado.</p>
            <p>
              {busca.trim() || filtroPerfil
                ? 'Ajuste o filtro de perfil ou o termo de busca para visualizar outros registros.'
                : 'Ainda não há usuários cadastrados no sistema.'}
            </p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Matrícula / Documento</th>
                  <th>E-mail</th>
                  <th>Perfil</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>
                      <strong>{usuario.nome}</strong>
                    </td>
                    <td>
                      <span className="meta-code">{usuario.matricula}</span>
                    </td>
                    <td>{usuario.email}</td>
                    <td>
                      <span className={CLASSE_BADGE_PERFIL[usuario.perfil]}>
                        {usuario.perfil}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
