import { Outlet, useLocation } from 'react-router-dom';
import { EstadoRotaProtegida } from '../types';
import { Topbar } from './layout/Topbar';
import { AlertBanner } from './ui/AlertBanner';

export function AppLayout() {
  const location = useLocation();
  const state = location.state as EstadoRotaProtegida | null;

  return (
    <div className="portal-shell">
      <Topbar />
      <main className="main-container">
        {state?.acessoNegado && (
          <div className="rbac-alert-wrapper">
            <AlertBanner
              variant="error"
              message={`Acesso negado: o seu perfil não possui permissão para acessar ${state.rotaTentada ?? 'esta rota'}.`}
            />
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
