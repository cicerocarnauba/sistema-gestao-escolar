import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { PerfilUsuario } from '../../types';
import { BrandMark } from '../ui/BrandMark';
import { Button } from '../ui/Button';
import { RoleBadge } from '../ui/RoleBadge';

export interface ItemMenu {
  rotulo: string;
  caminho: string;
  perfis: PerfilUsuario[];
}

export const ITENS_MENU: ItemMenu[] = [
  { rotulo: 'Usuários', caminho: '/admin/usuarios', perfis: ['ADMIN'] },
  { rotulo: 'Turmas', caminho: '/admin/turmas', perfis: ['ADMIN'] },
  { rotulo: 'Matrículas', caminho: '/admin/matriculas', perfis: ['ADMIN'] },
  { rotulo: 'Minhas Turmas', caminho: '/professor/turmas', perfis: ['PROFESSOR'] },
  { rotulo: 'Minhas Turmas', caminho: '/aluno/turmas', perfis: ['ALUNO'] },
  { rotulo: 'Boletim', caminho: '/aluno/boletim', perfis: ['ALUNO'] },
];

export function obterItensMenuPorPerfil(perfil?: PerfilUsuario | null): ItemMenu[] {
  if (!perfil) {
    return [];
  }
  return ITENS_MENU.filter((item) => item.perfis.includes(perfil));
}

export function Topbar() {
  const { usuario, possuiPerfil, encerrarSessao, rotaInicialPorPerfil } = useAuth();
  const navigate = useNavigate();

  const itensVisiveis = ITENS_MENU.filter((item) => possuiPerfil(...item.perfis));

  function handleLogout() {
    encerrarSessao();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <Link
            to={usuario ? rotaInicialPorPerfil(usuario.perfil) : '/login'}
            className="brand-link"
          >
            <BrandMark label="Gestão Escolar" size="sm" />
          </Link>

          <nav className="topbar-nav" aria-label="Navegação principal">
            {itensVisiveis.map((item) => (
              <NavLink
                key={item.caminho}
                to={item.caminho}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link-active' : 'nav-link'
                }
              >
                {item.rotulo}
              </NavLink>
            ))}
          </nav>
        </div>

        {usuario && (
          <div className="topbar-user">
            <NavLink
              to="/perfil"
              className={({ isActive }) =>
                isActive
                  ? 'nav-link nav-link-active topbar-profile-link'
                  : 'nav-link topbar-profile-link'
              }
              title="Ver meu perfil"
            >
              <span>{usuario.nome}</span>
              <RoleBadge perfil={usuario.perfil} />
            </NavLink>
            <Button
              type="button"
              variant="ghost"
              icon="logout"
              onClick={handleLogout}
            >
              Sair
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
