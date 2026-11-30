import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import { listarTurmas } from '../../services/turmaService';
import { TurmaResumo } from '../../types';

export function TurmasAlunoPage() {
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroPeriodo, setFiltroPeriodo] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarTurmas = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarTurmas();
      setTurmas(lista);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar suas turmas matriculadas.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarTurmas();
  }, [carregarTurmas]);

  const periodosDisponiveis = useMemo(() => {
    const periodos = Array.from(new Set(turmas.map((turma) => turma.periodoLetivo)));
    return periodos.sort((a, b) => b.localeCompare(a, 'pt-BR'));
  }, [turmas]);

  const turmasFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    return turmas.filter((turma) => {
      const correspondePeriodo = !filtroPeriodo || turma.periodoLetivo === filtroPeriodo;
      const nomeProfessor = (turma.professorNome ?? '').toLocaleLowerCase('pt-BR');
      const correspondeBusca =
        !termo ||
        turma.codigo.toLocaleLowerCase('pt-BR').includes(termo) ||
        turma.disciplina.toLocaleLowerCase('pt-BR').includes(termo) ||
        nomeProfessor.includes(termo);
      return correspondePeriodo && correspondeBusca;
    });
  }, [busca, filtroPeriodo, turmas]);

  return (
    <section>
      <header className="page-header">
        <h1>Turmas Matriculadas</h1>
        <p>Disciplinas ativas, período letivo e docente responsável.</p>
      </header>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <MaterialIcon name="school" className="field-icon" />
              <span>Minhas Turmas</span>
            </h2>
            <p className="panel-subtitle">
              Consulte as turmas em que você possui matrícula ativa.
            </p>
          </div>
          <span className="badge-count">
            {turmasFiltradas.length} {turmasFiltradas.length === 1 ? 'turma' : 'turmas'}
          </span>
        </div>

        {erro && <AlertBanner message={erro} variant="error" />}

        <div className="form-row-2">
          <TextField
            id="buscaTurma"
            name="buscaTurma"
            label="Buscar turma"
            icon="search"
            type="search"
            placeholder="Código, disciplina ou professor"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            disabled={carregando}
          />
          <div className="form-field">
            <label htmlFor="filtroPeriodo" className="label-with-icon">
              <MaterialIcon name="calendar_today" className="field-icon" />
              <span>Período Letivo</span>
            </label>
            <select
              id="filtroPeriodo"
              name="filtroPeriodo"
              value={filtroPeriodo}
              onChange={(event) => setFiltroPeriodo(event.target.value)}
              disabled={carregando || periodosDisponiveis.length === 0}
            >
              <option value="">Todos os períodos</option>
              {periodosDisponiveis.map((periodo) => (
                <option key={periodo} value={periodo}>
                  {periodo}
                </option>
              ))}
            </select>
          </div>
        </div>

        {carregando ? (
          <div className="empty-state">
            <p>Carregando turmas matriculadas...</p>
          </div>
        ) : erro && turmas.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="error_outline" className="field-icon" />
            <p>Não foi possível exibir suas turmas no momento.</p>
            <p>
              <Button
                type="button"
                variant="secondary"
                icon="refresh"
                onClick={() => void carregarTurmas()}
              >
                Tentar novamente
              </Button>
            </p>
          </div>
        ) : turmas.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="class" className="field-icon" />
            <p>Você não possui turmas matriculadas no momento.</p>
            <p>Quando sua matrícula for efetivada, suas turmas aparecerão aqui.</p>
          </div>
        ) : turmasFiltradas.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="search_off" className="field-icon" />
            <p>Nenhuma turma encontrada.</p>
            <p>Ajuste os termos da busca ou selecione outro período letivo.</p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Disciplina</th>
                  <th>Período Letivo</th>
                  <th>Professor Responsável</th>
                </tr>
              </thead>
              <tbody>
                {turmasFiltradas.map((turma) => (
                  <tr key={turma.id}>
                    <td>
                      <span className="meta-code">{turma.codigo}</span>
                    </td>
                    <td>
                      <strong>{turma.disciplina}</strong>
                    </td>
                    <td>
                      <span className="meta-code">{turma.periodoLetivo}</span>
                    </td>
                    <td>{turma.professorNome || 'Não informado'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
