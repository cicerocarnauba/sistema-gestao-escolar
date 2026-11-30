import { KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { CadastroUsuarioModal } from '../../components/usuarios/CadastroUsuarioModal';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingRows } from '../../components/ui/LoadingRows';
import { RoleBadge } from '../../components/ui/RoleBadge';
import { TextField } from '../../components/ui/TextField';
import { listarUsuarios } from '../../services/usuarioService';
import { PerfilUsuario, UsuarioResumo } from '../../types';
import { mapearMensagemErro } from '../../utils/erros';

const ABAS = [
  { perfil: 'TODOS', rotulo: 'Todos', busca: 'usuários', vazio: 'Nenhum usuário cadastrado.' },
  { perfil: 'ALUNO', rotulo: 'Alunos', busca: 'alunos', vazio: 'Nenhum aluno cadastrado.' },
  { perfil: 'PROFESSOR', rotulo: 'Professores', busca: 'professores', vazio: 'Nenhum professor cadastrado.' },
  { perfil: 'ADMIN', rotulo: 'Administradores', busca: 'administradores', vazio: 'Nenhum administrador cadastrado.' },
] as const;

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioResumo[]>([]);
  const [perfilAtivo, setPerfilAtivo] = useState<PerfilUsuario | 'TODOS'>('TODOS');
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [exibirCadastro, setExibirCadastro] = useState(false);
  const [sucessoCadastro, setSucessoCadastro] = useState<string | null>(null);
  const ultimaConsulta = useRef(0);
  const abaAtiva = ABAS.find(({ perfil }) => perfil === perfilAtivo) ?? ABAS[0];

  const carregarUsuarios = useCallback(async () => {
    const consulta = ++ultimaConsulta.current;
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarUsuarios();
      if (consulta === ultimaConsulta.current) setUsuarios(lista);
    } catch (err) {
      if (consulta === ultimaConsulta.current) setErro(mapearMensagemErro(err));
    } finally {
      if (consulta === ultimaConsulta.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarUsuarios();
    return () => {
      ultimaConsulta.current += 1;
    };
  }, [carregarUsuarios]);

  function navegarAbas(event: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const alvos: Record<string, number> = {
      ArrowLeft: (indice + ABAS.length - 1) % ABAS.length,
      ArrowRight: (indice + 1) % ABAS.length,
      Home: 0,
      End: ABAS.length - 1,
    };
    const destino = alvos[event.key];
    if (destino === undefined) return;

    event.preventDefault();
    setPerfilAtivo(ABAS[destino].perfil);
    event.currentTarget.parentElement?.querySelectorAll('button')[destino]?.focus();
  }

  function confirmarCadastro(usuario: UsuarioResumo) {
    setExibirCadastro(false);
    setSucessoCadastro(`Usuário cadastrado com sucesso (${usuario.nome}).`);
    setPerfilAtivo(usuario.perfil);
    setBusca('');
    void carregarUsuarios();
  }

  const termo = busca.trim().toLocaleLowerCase('pt-BR');
  const usuariosFiltrados = usuarios.filter(
    ({ perfil, nome, email, matricula }) =>
      (perfilAtivo === 'TODOS' || perfil === perfilAtivo) &&
      [nome, email, matricula].some((valor) => valor.toLocaleLowerCase('pt-BR').includes(termo)),
  );

  return (
    <section>
      <header className="page-header page-header-row">
        <div>
          <h1>Usuários</h1>
          <p>Consulte os usuários do sistema e cadastre alunos e professores.</p>
        </div>
        <Button
          type="button"
          icon="person_add"
          aria-haspopup="dialog"
          onClick={() => {
            setSucessoCadastro(null);
            setExibirCadastro(true);
          }}
        >
          Novo usuário
        </Button>
      </header>

      {sucessoCadastro && <AlertBanner message={sucessoCadastro} variant="success" />}

      <div className="panel">
        <div className="usuarios-abas" role="tablist" aria-label="Perfis de usuário">
          {ABAS.map(({ perfil, rotulo }, indice) => (
            <button
              type="button"
              key={perfil}
              id={`aba-usuarios-${perfil}`}
              role="tab"
              aria-selected={perfil === perfilAtivo}
              aria-controls="lista-usuarios"
              tabIndex={perfil === perfilAtivo ? 0 : -1}
              onClick={() => setPerfilAtivo(perfil)}
              onKeyDown={(event) => navegarAbas(event, indice)}
            >
              {rotulo}
            </button>
          ))}
        </div>

        <div id="lista-usuarios" role="tabpanel" aria-labelledby={`aba-usuarios-${perfilAtivo}`}>
          <div className="usuarios-ferramentas">
            <TextField
              id="buscaUsuario"
              name="buscaUsuario"
              label={`Buscar ${abaAtiva.busca}`}
              icon="search"
              type="search"
              placeholder="Nome, e-mail ou matrícula"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />
            <div className="panel-actions">
              {!carregando && !erro && (
                <span className="badge-count">
                  {usuariosFiltrados.length}{' '}
                  {usuariosFiltrados.length === 1 ? 'registro' : 'registros'}
                </span>
              )}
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

          {erro && <AlertBanner message={erro} />}
          {carregando ? (
            <LoadingRows rotulo="Carregando usuários" />
          ) : erro ? null : usuariosFiltrados.length === 0 ? (
            <EmptyState
              icone="search_off"
              titulo={termo ? 'Nenhum resultado para a busca.' : abaAtiva.vazio}
              descricao={termo ? 'Tente outro nome, e-mail ou matrícula.' : undefined}
            />
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">Matrícula / Documento</th>
                    <th scope="col">E-mail</th>
                    {perfilAtivo === 'TODOS' && <th scope="col">Perfil</th>}
                  </tr>
                </thead>
                <tbody>
                  {usuariosFiltrados.map(({ id, nome, email, matricula, perfil }) => (
                    <tr key={id}>
                      <td>
                        <strong>{nome}</strong>
                      </td>
                      <td>
                        <span className="meta-code">{matricula}</span>
                      </td>
                      <td>{email}</td>
                      {perfilAtivo === 'TODOS' && <td><RoleBadge perfil={perfil} /></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {exibirCadastro && (
        <CadastroUsuarioModal
          perfilInicial={perfilAtivo === 'PROFESSOR' ? 'PROFESSOR' : 'ALUNO'}
          onCadastrado={confirmarCadastro}
          onFechar={() => setExibirCadastro(false)}
        />
      )}
    </section>
  );
}
