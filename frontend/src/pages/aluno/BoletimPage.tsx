import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { useAuth } from '../../contexts/AuthContext';
import { consultarBoletim } from '../../services/boletimService';
import { ItemBoletim, SituacaoAcademica } from '../../types';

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

function formatarNota(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  });
}

export function BoletimPage() {
  const { usuario } = useAuth();
  const [itens, setItens] = useState<ItemBoletim[]>([]);
  const [filtroPeriodo, setFiltroPeriodo] = useState('');
  const [filtroSituacao, setFiltroSituacao] = useState<SituacaoAcademica | ''>('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarBoletim = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await consultarBoletim();
      setItens(dados);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar o boletim acadêmico.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarBoletim();
  }, [carregarBoletim]);

  const periodosDisponiveis = useMemo(() => {
    const unicos = new Set(itens.map((item) => item.periodoLetivo));
    return Array.from(unicos).sort((a, b) => b.localeCompare(a, 'pt-BR'));
  }, [itens]);

  const itensFiltrados = useMemo(() => {
    return itens.filter((item) => {
      const correspondePeriodo = !filtroPeriodo || item.periodoLetivo === filtroPeriodo;
      const correspondeSituacao = !filtroSituacao || item.situacao === filtroSituacao;
      return correspondePeriodo && correspondeSituacao;
    });
  }, [filtroPeriodo, filtroSituacao, itens]);

  const resumo = useMemo(() => {
    let aprovadas = 0;
    let emAndamento = 0;
    let reprovadas = 0;

    for (const item of itens) {
      if (item.situacao === 'APROVADO') {
        aprovadas += 1;
      } else if (item.situacao === 'REPROVADO') {
        reprovadas += 1;
      } else {
        emAndamento += 1;
      }
    }

    return {
      total: itens.length,
      aprovadas,
      emAndamento,
      reprovadas,
    };
  }, [itens]);

  return (
    <section>
      <header className="page-header page-header-row">
        <div>
          <h1>Boletim Acadêmico</h1>
          <p>
            Notas lançadas, média calculada e situação por disciplina
            {usuario ? ` · ${usuario.nome} (${usuario.matricula})` : ''}.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          icon="refresh"
          onClick={() => void carregarBoletim()}
          disabled={carregando}
        >
          {carregando ? 'Atualizando...' : 'Atualizar'}
        </Button>
      </header>

      {erro && <AlertBanner message={erro} variant="error" />}

      {!carregando && !erro && itens.length > 0 && (
        <div className="boletim-summary-grid">
          <div className="boletim-stat-card">
            <span className="boletim-stat-label">Disciplinas</span>
            <span className="boletim-stat-value">{resumo.total}</span>
          </div>
          <div className="boletim-stat-card">
            <span className="boletim-stat-label">Aprovado</span>
            <span className="boletim-stat-value boletim-stat-value-approved">
              {resumo.aprovadas}
            </span>
          </div>
          <div className="boletim-stat-card">
            <span className="boletim-stat-label">Em andamento</span>
            <span className="boletim-stat-value boletim-stat-value-progress">
              {resumo.emAndamento}
            </span>
          </div>
          <div className="boletim-stat-card">
            <span className="boletim-stat-label">Reprovado</span>
            <span className="boletim-stat-value boletim-stat-value-failed">
              {resumo.reprovadas}
            </span>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <MaterialIcon name="assignment" className="field-icon" />
              <span>Desempenho por Disciplina</span>
            </h2>
            <p className="panel-subtitle">
              Aprovação com média igual ou superior a 7,0 nas avaliações registradas.
            </p>
          </div>
          <span className="badge-count">
            {itensFiltrados.length}{' '}
            {itensFiltrados.length === 1 ? 'disciplina' : 'disciplinas'}
          </span>
        </div>

        {!carregando && itens.length > 0 && (
          <div className="boletim-filters">
            <div className="form-field">
              <label htmlFor="filtroPeriodo">Período Letivo</label>
              <select
                id="filtroPeriodo"
                value={filtroPeriodo}
                onChange={(event) => setFiltroPeriodo(event.target.value)}
              >
                <option value="">Todos os períodos</option>
                {periodosDisponiveis.map((periodo) => (
                  <option key={periodo} value={periodo}>
                    {periodo}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="filtroSituacao">Situação</label>
              <select
                id="filtroSituacao"
                value={filtroSituacao}
                onChange={(event) =>
                  setFiltroSituacao(event.target.value as SituacaoAcademica | '')
                }
              >
                <option value="">Todas as situações</option>
                <option value="APROVADO">Aprovado</option>
                <option value="EM_ANDAMENTO">Em andamento</option>
                <option value="REPROVADO">Reprovado</option>
              </select>
            </div>
          </div>
        )}

        {carregando ? (
          <div className="empty-state">
            <p>Carregando boletim acadêmico...</p>
          </div>
        ) : itens.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="school" className="field-icon" />
            <p>Nenhuma disciplina encontrada no seu boletim.</p>
            <p>Você ainda não possui matrículas ativas registradas.</p>
          </div>
        ) : itensFiltrados.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="search_off" className="field-icon" />
            <p>Nenhuma disciplina corresponde aos filtros selecionados.</p>
            <p>Ajuste o período letivo ou a situação para visualizar novamente.</p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Disciplina</th>
                  <th>Período Letivo</th>
                  <th>Notas Lançadas</th>
                  <th>Média</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {itensFiltrados.map((item) => {
                  const situacaoConfig = CONFIG_SITUACAO[item.situacao];
                  const classeMedia =
                    item.situacao === 'APROVADO'
                      ? 'boletim-media-approved'
                      : item.situacao === 'REPROVADO'
                        ? 'boletim-media-failed'
                        : '';

                  return (
                    <tr key={item.turmaId}>
                      <td>
                        <strong>{item.disciplina}</strong>
                        <br />
                        <span className="meta-code">{item.codigoTurma}</span>
                      </td>
                      <td>
                        <span className="meta-code">{item.periodoLetivo}</span>
                      </td>
                      <td>
                        {item.notas.length === 0 ? (
                          <span className="boletim-no-grades">Nenhuma nota lançada</span>
                        ) : (
                          <div className="boletim-notas-list">
                            {item.notas.map((nota) => (
                              <span key={nota.id} className="boletim-nota-chip">
                                <span>{nota.avaliacao}:</span>
                                <span className="boletim-nota-valor">
                                  {formatarNota(nota.valor)}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td>
                        {item.media === null ? (
                          <span className="boletim-no-grades">—</span>
                        ) : (
                          <span className={`boletim-media ${classeMedia}`}>
                            {formatarNota(item.media)}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${situacaoConfig.classe}`}>
                          <MaterialIcon
                            name={situacaoConfig.icone}
                            className="status-badge-icon"
                          />
                          <span>{situacaoConfig.rotulo}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
