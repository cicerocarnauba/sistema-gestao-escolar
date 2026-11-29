import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROTULO_PERFIL } from '../types';
import { Button } from '../components/ui/Button';
import { RoleBadge } from '../components/ui/RoleBadge';

export function PerfilPage() {
  const { usuario, rotaInicialPorPerfil } = useAuth();
  const navigate = useNavigate();

  if (!usuario) return null;

  return (
    <section className="perfil-page">
      <header className="page-header page-header-row">
        <div>
          <h1>Meu Perfil</h1>
          <p>Informações da sua conta no portal acadêmico.</p>
        </div>

        <div className="page-header-actions">
          <Button
            type="button"
            variant="secondary"
            icon="arrow_back"
            onClick={() => navigate(rotaInicialPorPerfil(usuario.perfil))}
          >
            Voltar ao início
          </Button>
        </div>
      </header>

      <dl className="perfil-dl">
        <div className="perfil-dl-row">
          <dt>Nome completo</dt>
          <dd>{usuario.nome}</dd>
        </div>
        <div className="perfil-dl-row">
          <dt>E-mail</dt>
          <dd>{usuario.email}</dd>
        </div>
        <div className="perfil-dl-row">
          <dt>Matrícula</dt>
          <dd className="mono-value">{usuario.matricula}</dd>
        </div>
        <div className="perfil-dl-row">
          <dt>Perfil de acesso</dt>
          <dd>
            <RoleBadge perfil={usuario.perfil} />
            <span className="perfil-dl-hint">{ROTULO_PERFIL[usuario.perfil]}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
