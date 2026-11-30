import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { PerfilPage } from './pages/PerfilPage';
import { UsuariosPage } from './pages/admin/UsuariosPage';
import { TurmasAdminPage } from './pages/admin/TurmasAdminPage';
import { MatriculasPage } from './pages/admin/MatriculasPage';
import { TurmasProfessorPage } from './pages/professor/TurmasProfessorPage';
import { TurmasAlunoPage } from './pages/aluno/TurmasAlunoPage';
import { BoletimPage } from './pages/aluno/BoletimPage';

function RedirecionamentoInicial() {
  const { autenticado, usuario, rotaInicialPorPerfil } = useAuth();

  if (autenticado && usuario) {
    return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
  }

  return <Navigate to="/login" replace />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RedirecionamentoInicial />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/perfil" element={<PerfilPage />} />

              <Route element={<ProtectedRoute perfisPermitidos={['ADMIN']} />}>
                <Route path="/admin/usuarios" element={<UsuariosPage />} />
                <Route path="/admin/turmas" element={<TurmasAdminPage />} />
                <Route path="/admin/matriculas" element={<MatriculasPage />} />
              </Route>

              <Route element={<ProtectedRoute perfisPermitidos={['PROFESSOR']} />}>
                <Route path="/professor/turmas" element={<TurmasProfessorPage />} />
                <Route path="/professor/notas" element={<Navigate to="/professor/turmas" replace />} />
              </Route>

              <Route element={<ProtectedRoute perfisPermitidos={['ALUNO']} />}>
                <Route path="/aluno/turmas" element={<TurmasAlunoPage />} />
                <Route path="/aluno/turmas/:turmaId" element={<BoletimPage />} />
                <Route path="/aluno/boletim" element={<Navigate to="/aluno/turmas" replace />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<RedirecionamentoInicial />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
