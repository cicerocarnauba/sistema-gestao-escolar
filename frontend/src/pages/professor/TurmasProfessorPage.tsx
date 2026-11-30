import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import { listarTurmasProfessor } from '../../services/turmaService';
import { AlunoTurma, TurmaProfessor } from '../../types';

interface TurmaFiltrada {
  turma: TurmaProfessor;
  alunosVisiveis: AlunoTurma[];
}

export function TurmasProfessorPage() {
  const [turmas, setTurmas] = useState<TurmaProfessor[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroPeriodo, setFiltroPeriodo] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarTurmas = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await listarTurmasProfessor();
      setTurmas(dados);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as turmas vinculadas.',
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

  const turmasFiltradas = useMemo<TurmaFiltrada[]>(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');

    return turmas
      .filter((turma) => !filtroPeriodo || turma.periodoLetivo === filtroPeriodo)
      .reduce<TurmaFiltrada[]>((acumulado, turma) => {
        const alunos = turma.alunos ?? [];
        if (!termo) {
          acumulado.push({ turma, alunosVisiveis: alunos });
          return acumulado;
        }

        const correspondeTurma =
          turma.codigo.toLocaleLowerCase('pt-BR').includes(termo) ||
          turma.disciplina.toLocaleLowerCase('pt-BR').includes(termo);

        if (correspondeTurma) {
          acumulado.push({ turma, alunosVisiveis: alunos });
          return acumulado;
        }

        const alunosCorrespondentes = alunos.filter(
          (aluno) =>
            aluno.nome.toLocaleLowerCase('pt-BR').includes(termo) ||
            aluno.matricula.toLocaleLowerCase('pt-BR').includes(termo) ||
            aluno.email.toLocaleLowerCase('pt-BR').includes(termo),
        );

        if (alunosCorrespondentes.length > 0) {
          acumulado.push({ turma, alunosVisiveis: alunosCorrespondentes });
        }

        return acumulado;
      }, []);
  }, [busca, filtroPeriodo, turmas]);

  const totalAlunosExibidos = useMemo(
    () => turmasFiltradas.reduce((total, item) => total + item.alunosVisiveis.length, 0),
    [turmasFiltradas],
  );

  return (
    <section>
      <header className="page-header">
        <h1>Minhas Turmas</h1>
        <p>
          Consulte as turmas em que você atua como professor titular e os alunos com matrícula ativa.
        </p>
      </header>

      <div className="panel-stack">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                <MaterialIcon name="school" className="field-icon" />
                <span>Turmas Vinculadas</span>
              </h2>
              <p className="panel-subtitle">
                Filtre por código, disciplina, período letivo ou dados do aluno matriculado.
              </p>
            </div>
            <span className="badge-count">
              {turmasFiltradas.length} {turmasFiltradas.length === 1 ? 'turma' : 'turmas'} ·{' '}
              {totalAlunosExibidos} {totalAlunosExibidos === 1 ? 'aluno' : 'alunos'}
            </span>
          </div>

          {erro && <AlertBanner message={erro} variant="error" />}

          <div className="form-row-2">
            <TextField
              id="buscaTurmaProfessor"
              name="buscaTurmaProfessor"
              label="Buscar"
              icon="search"
              type="search"
              placeholder="Código, disciplina, aluno ou matrícula"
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
              <p>Carregando suas turmas...</p>
            </div>
          ) : turmas.length === 0 && !erro ? (
            <div className="empty-state">
              <MaterialIcon name="class" className="field-icon" />
              <p>Nenhuma turma vinculada ao seu usuário até o momento.</p>
              <p>Quando o administrador vincular você como professor titular, as turmas aparecerão aqui.</p>
            </div>
          ) : turmasFiltradas.length === 0 && !erro ? (
            <div className="empty-state">
              <MaterialIcon name="search_off" className="field-icon" />
              <p>Nenhuma turma encontrada para os filtros aplicados.</p>
              <p>Ajuste os termos de busca ou selecione outro período letivo.</p>
            </div>
          ) : null}
        </div>

        {!carregando &&
          turmasFiltradas.map(({ turma, alunosVisiveis }) => (
            <div key={turma.id} className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">
                    <MaterialIcon name="menu_book" className="field-icon" />
                    <span>{turma.disciplina}</span>
                  </h2>
                  <div className="turma-meta-list">
                    <span className="meta-code">{turma.codigo}</span>
                    <span className="meta-code">{turma.periodoLetivo}</span>
                    {turma.professorNome && (
                      <span className="turma-professor">
                        Professor titular: {turma.professorNome}
                      </span>
                    )}
                  </div>
                </div>
                <span className="badge-count">
                  {alunosVisiveis.length} {alunosVisiveis.length === 1 ? 'aluno' : 'alunos'}
                </span>
              </div>

              {alunosVisiveis.length === 0 ? (
                <div className="empty-state">
                  <MaterialIcon name="group_off" className="field-icon" />
                  <p>Nenhum aluno com matrícula ativa nesta turma.</p>
                </div>
              ) : (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Matrícula</th>
                        <th>Nome</th>
                        <th>E-mail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alunosVisiveis.map((aluno) => (
                        <tr key={aluno.id}>
                          <td>
                            <span className="meta-code">{aluno.matricula}</span>
                          </td>
                          <td>
                            <strong>{aluno.nome}</strong>
                          </td>
                          <td>{aluno.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
      </div>
    </section>
  );
}
