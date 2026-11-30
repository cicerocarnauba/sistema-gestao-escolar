import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { EstadoRotaProtegida, PerfilUsuario } from '../types';

interface ProtectedRouteProps {
  perfisPermitidos?: PerfilUsuario[];
}

export function ProtectedRoute({ perfisPermitidos }: ProtectedRouteProps) {
  const { usuario, autenticado, possuiPerfil, rotaInicialPorPerfil } = useAuth();
  const location = useLocation();

  if (!autenticado || !usuario) {
    const estado: EstadoRotaProtegida = { from: location.pathname };
    return <Navigate to="/login" replace state={estado} />;
  }

  if (perfisPermitidos && !possuiPerfil(...perfisPermitidos)) {
    const estado: EstadoRotaProtegida = {
      acessoNegado: true,
      rotaTentada: location.pathname,
    };
    return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace state={estado} />;
  }

  return <Outlet />;
}
