import { useCallback, useEffect, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { Link, useParams } from 'react-router-dom';
import { consultarBoletim } from '../../services/boletimService';
import { ItemBoletim, SituacaoAcademica } from '../../types';
import { formatarMedia, formatarNota } from '../../utils/notas';

const CONFIG_SITUACAO: Record<
  SituacaoAcademica,
  { rotulo: string; classe: string; icone: string }
> = {
  APROVADO: {
    rotulo: 'Aprovado',
    classe: 'status-badge-approved',
    icone: 'check_circle',
  },
  REPROVADO: {
    rotulo: 'Reprovado',
    classe: 'status-badge-failed',
    icone: 'cancel',
  },
  EM_ANDAMENTO: {
    rotulo: 'Em andamento',
    classe: 'status-badge-progress',
    icone: 'schedule',
  },
};

export function BoletimPage() {
  const { turmaId } = useParams();
  const [itens, setItens] = useState<ItemBoletim[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarBoletim = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setItens(await consultarBoletim());
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível carregar o boletim.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarBoletim();
  }, [carregarBoletim]);

  const turma = erro ? undefined : itens.find((item) => item.turmaId === turmaId);
  const situacao = turma ? CONFIG_SITUACAO[turma.situacao] : undefined;

  return (
    <section>
      <div className="turma-breadcrumb">
        <Link className="turma-back-btn" to="/aluno/turmas">
          <MaterialIcon name="arrow_back" className="turma-back-icon" />
          <span>Voltar para Minhas Turmas</span>
        </Link>
      </div>

      <header className="page-header page-header-row">
        <div>
          <h1>{turma?.disciplina ?? 'Boletim da turma'}</h1>
          {turma && <p>Turma {turma.codigoTurma} · {turma.periodoLetivo}</p>}
        </div>
        <Button
          type="button"
          variant="secondary"
          icon="refresh"
          onClick={() => void carregarBoletim()}
          disabled={carregando}
        >
          {carregando ? 'Carregando...' : erro ? 'Tentar novamente' : 'Atualizar'}
        </Button>
      </header>

      {erro && <AlertBanner message={erro} variant="error" />}
      {carregando ? (
        <div className="empty-state" role="status">Carregando boletim da turma...</div>
      ) : turma && situacao ? (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Notas e desempenho</h2>
              <p className="panel-subtitle">
                Média <strong>{turma.media === null ? '—' : formatarMedia(turma.media)}</strong>
              </p>
            </div>
            <span className={`status-badge ${situacao.classe}`}>
              <MaterialIcon name={situacao.icone} className="status-badge-icon" />
              {situacao.rotulo}
            </span>
          </div>

          {turma.notas.length === 0 ? (
            <div className="empty-state">Nenhuma nota lançada nesta turma.</div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table" aria-label="Notas da turma">
                <thead>
                  <tr>
                    <th scope="col">Avaliação</th>
                    <th scope="col">Nota</th>
                  </tr>
                </thead>
                <tbody>
                  {turma.notas.map((nota) => (
                    <tr key={nota.id}>
                      <td>{nota.avaliacao}</td>
                      <td className="mono-value">{formatarNota(nota.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : !erro && (
        <div className="empty-state">Esta turma não está disponível entre suas matrículas ativas.</div>
      )}
    </section>
  );
}
