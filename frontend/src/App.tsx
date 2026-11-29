import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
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

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Perfil autenticado (todos os perfis) */}
              <Route path="/perfil" element={<PerfilPage />} />

              {/* Rotas do Administrador */}
              <Route element={<ProtectedRoute perfisPermitidos={['ADMIN']} />}>
                <Route path="/admin/usuarios" element={<UsuariosPage />} />
                <Route path="/admin/turmas" element={<TurmasAdminPage />} />
                <Route path="/admin/matriculas" element={<MatriculasPage />} />
              </Route>

              {/* Rotas do Professor */}
              <Route element={<ProtectedRoute perfisPermitidos={['PROFESSOR']} />}>
                <Route path="/professor/turmas" element={<TurmasProfessorPage />} />
                <Route path="/professor/notas" element={<Navigate to="/professor/turmas" replace />} />
              </Route>

              {/* Rotas do Aluno */}
              <Route element={<ProtectedRoute perfisPermitidos={['ALUNO']} />}>
                <Route path="/aluno/turmas" element={<TurmasAlunoPage />} />
                <Route path="/aluno/boletim" element={<BoletimPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
