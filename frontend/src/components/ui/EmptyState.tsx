import { MaterialIcon } from './MaterialIcon';

interface EmptyStateProps {
  icone: string;
  titulo: string;
  descricao?: string;
}

export function EmptyState({ icone, titulo, descricao }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <MaterialIcon name={icone} className="empty-state-icon" />
      <p className="empty-state-title">{titulo}</p>
      {descricao && <p className="empty-state-desc">{descricao}</p>}
    </div>
  );
}
