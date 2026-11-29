import { SituacaoAcademica } from '../../types';

interface StatusBadgeProps {
  situacao: SituacaoAcademica;
}

const ROTULO_POR_SITUACAO: Record<SituacaoAcademica, string> = {
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado',
  EM_ANDAMENTO: 'Em andamento',
};

const CLASSE_POR_SITUACAO: Record<SituacaoAcademica, string> = {
  APROVADO: 'status-badge status-approved',
  REPROVADO: 'status-badge status-failed',
  EM_ANDAMENTO: 'status-badge status-progress',
};

export function StatusBadge({ situacao }: StatusBadgeProps) {
  return (
    <span className={CLASSE_POR_SITUACAO[situacao]}>
      {ROTULO_POR_SITUACAO[situacao]}
    </span>
  );
}
