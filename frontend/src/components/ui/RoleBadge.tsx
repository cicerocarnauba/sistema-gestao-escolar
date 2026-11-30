import { PerfilUsuario } from '../../types';

interface RoleBadgeProps {
  perfil: PerfilUsuario;
}

/** Tag de perfil padrão do sistema (badge-role do DESIGN.md). */
export function RoleBadge({ perfil }: RoleBadgeProps) {
  return <span className="badge-role">{perfil}</span>;
}
