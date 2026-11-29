import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import {
  listarAlunosDisponiveis,
  listarMatriculas,
  listarTurmasAtivas,
  matricularAluno,
} from '../../services/matriculasService';
import {
  AlunoResumo,
  Matricula,
  TurmaResumo,
} from '../../types/matricula';

export function MatriculasPage() {
  const [alunos, setAlunos] = useState<AlunoResumo[]>([]);
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [alunoId, setAlunoId] = useState('');
  const [turmaId, setTurmaId] = useState('');
  const [filtroTurma, setFiltroTurma] = useState('');
  const [buscaAluno, setBuscaAluno] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarDados = useCallback(async () => {
    setCarregandoDados(true);
    setErro(null);
    try {
      const [listaAlunos, listaTurmas, listaMatriculas] = await Promise.all([
        listarAlunosDisponiveis(),
        listarTurmasAtivas(),
        listarMatriculas(),
      ]);
      setAlunos(listaAlunos);
      setTurmas(listaTurmas);
      setMatriculas(listaMatriculas);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados de matrícula.',
      );
    } finally {
      setCarregandoDados(false);
    }
  }, []);

  useEffect(() => {
    void carregarDados();
  }, [carregarDados]);

  const turmaSelecionada = turmas.find((turma) => turma.id === turmaId);

  const turmasDoFiltro = useMemo(() => {
    const unicas = new Map<string, Matricula>();
    matriculas.forEach((matricula) => {
      if (!unicas.has(matricula.turmaId)) {
        unicas.set(matricula.turmaId, matricula);
      }
    });
    return Array.from(unicas.values());
  }, [matriculas]);

  const matriculasFiltradas = useMemo(() => {
    const termo = buscaAluno.trim().toLocaleLowerCase('pt-BR');
    return matriculas.filter((matricula) => {
      const correspondeTurma = !filtroTurma || matricula.turmaId === filtroTurma;
      const correspondeBusca =
        !termo ||
        matricula.alunoNome.toLocaleLowerCase('pt-BR').includes(termo) ||
        matricula.alunoMatricula.toLocaleLowerCase('pt-BR').includes(termo);
      return correspondeTurma && correspondeBusca;
    });
  }, [buscaAluno, filtroTurma, matriculas]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setSucesso(null);
    setSalvando(true);

    try {
      const novaMatricula = await matricularAluno({ alunoId, turmaId });
      setMatriculas((atuais) => [novaMatricula, ...atuais]);
      setAlunoId('');
      setTurmaId('');
      setSucesso(
        `Aluno ${novaMatricula.alunoNome} matriculado com sucesso na turma ${novaMatricula.turmaCodigo}!`,
      );
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível efetivar a matrícula.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <h1>Matrículas</h1>
        <p>Vincule alunos cadastrados às turmas ativas do período letivo.</p>
      </header>

      <div className="admin-split-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                <MaterialIcon name="person_add" className="field-icon" />
                <span>Nova Matrícula</span>
              </h2>
              <p className="panel-subtitle">
                Selecione um aluno e uma turma ativa para efetivar o vínculo.
              </p>
            </div>
          </div>

          {erro && <AlertBanner message={erro} variant="error" />}
          {sucesso && <AlertBanner message={sucesso} variant="success" />}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="alunoId" className="label-with-icon">
                <MaterialIcon name="school" className="field-icon" />
                <span>Aluno</span>
              </label>
              <select
                id="alunoId"
                name="alunoId"
                value={alunoId}
                onChange={(event) => setAlunoId(event.target.value)}
                disabled={salvando || carregandoDados || alunos.length === 0}
                required
              >
                <option value="">
                  {carregandoDados ? 'Carregando alunos...' : 'Selecione um aluno...'}
                </option>
                {alunos.map((aluno) => (
                  <option key={aluno.id} value={aluno.id}>
                    {aluno.nome} — Matrícula: {aluno.matricula} ({aluno.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="turmaId" className="label-with-icon">
                <MaterialIcon name="class" className="field-icon" />
                <span>Turma Ativa</span>
              </label>
              <select
                id="turmaId"
                name="turmaId"
                value={turmaId}
                onChange={(event) => setTurmaId(event.target.value)}
                disabled={salvando || carregandoDados || turmas.length === 0}
                required
              >
                <option value="">
                  {carregandoDados ? 'Carregando turmas...' : 'Selecione uma turma...'}
                </option>
                {turmas
                  .filter((turma) => turma.status === 'ATIVA')
                  .map((turma) => (
                    <option key={turma.id} value={turma.id}>
                      {turma.codigo} - {turma.disciplina} ({turma.periodoLetivo}) • Prof.{' '}
                      {turma.professorNome}
                    </option>
                  ))}
              </select>
              <span className="field-hint">
                Somente turmas com situação ativa podem receber novas matrículas.
              </span>
            </div>

            {turmaSelecionada && (
              <AlertBanner
                variant="info"
                message={`Período letivo ${turmaSelecionada.periodoLetivo} · Professor titular: ${turmaSelecionada.professorNome}.`}
              />
            )}

            <Button
              type="submit"
              variant="primary"
              icon="how_to_reg"
              fullWidth
              disabled={!alunoId || !turmaId || salvando || carregandoDados}
            >
              {salvando ? 'Matriculando...' : 'Efetivar Matrícula'}
            </Button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                <MaterialIcon name="format_list_bulleted" className="field-icon" />
                <span>Matrículas Efetivadas</span>
              </h2>
              <p className="panel-subtitle">
                Consulte os vínculos de alunos e turmas registrados.
              </p>
            </div>
            <span className="badge-count">
              {matriculasFiltradas.length}{' '}
              {matriculasFiltradas.length === 1 ? 'matrícula' : 'matrículas'}
            </span>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="filtroTurma">Turma</label>
              <select
                id="filtroTurma"
                value={filtroTurma}
                onChange={(event) => setFiltroTurma(event.target.value)}
              >
                <option value="">Todas as turmas</option>
                {turmasDoFiltro.map((matricula) => (
                  <option key={matricula.turmaId} value={matricula.turmaId}>
                    {matricula.turmaCodigo} — {matricula.turmaDisciplina}
                  </option>
                ))}
              </select>
            </div>
            <TextField
              id="buscaAluno"
              name="buscaAluno"
              label="Aluno"
              type="search"
              placeholder="Nome ou matrícula"
              value={buscaAluno}
              onChange={(event) => setBuscaAluno(event.target.value)}
            />
          </div>

          {carregandoDados ? (
            <div className="empty-state">
              <p>Carregando matrículas...</p>
            </div>
          ) : matriculasFiltradas.length === 0 ? (
            <div className="empty-state">
              <MaterialIcon name="search_off" className="field-icon" />
              <p>Nenhuma matrícula encontrada.</p>
              <p>Ajuste os filtros ou efetive uma nova matrícula.</p>
            </div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Aluno</th>
                    <th>Turma</th>
                    <th>Período Letivo</th>
                    <th>Professor Titular</th>
                    <th>Data da Matrícula</th>
                    <th>Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {matriculasFiltradas.map((matricula) => (
                    <tr key={matricula.id}>
                      <td>
                        <strong>{matricula.alunoNome}</strong>
                        <br />
                        <span className="meta-code">{matricula.alunoMatricula}</span>
                      </td>
                      <td>
                        <span className="meta-code">{matricula.turmaCodigo}</span>
                        <br />
                        {matricula.turmaDisciplina}
                      </td>
                      <td>
                        <span className="meta-code">{matricula.periodoLetivo}</span>
                      </td>
                      <td>{matricula.professorNome}</td>
                      <td>
                        {new Date(matricula.criadoEm).toLocaleDateString('pt-BR')}
                      </td>
                      <td>
                        <span className="badge-count">{matricula.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
