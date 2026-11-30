import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import { useAuth } from '../../contexts/AuthContext';
import {
  listarAlunos,
  listarMatriculas,
  listarTurmas,
  matricularAluno,
} from '../../services/matriculasService';
import { TurmaResumo, UsuarioResumo } from '../../types';
import { MatriculaDetalhada } from '../../types/matricula';

export function MatriculasPage() {
  const { possuiPerfil } = useAuth();
  const podeGerenciarMatriculas = possuiPerfil('ADMIN');
  const [alunos, setAlunos] = useState<UsuarioResumo[]>([]);
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [matriculas, setMatriculas] = useState<MatriculaDetalhada[]>([]);
  const [alunoId, setAlunoId] = useState('');
  const [turmaId, setTurmaId] = useState('');
  const [filtroTurma, setFiltroTurma] = useState('');
  const [buscaAluno, setBuscaAluno] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarDados = useCallback(async () => {
    if (!podeGerenciarMatriculas) {
      setCarregandoDados(false);
      setErro('Acesso negado: apenas administradores podem gerenciar matrículas.');
      return;
    }
    setCarregandoDados(true);
    setErro(null);
    try {
      const [listaAlunos, listaTurmas, listaMatriculas] = await Promise.all([
        listarAlunos(),
        listarTurmas(),
        listarMatriculas(),
      ]);
      setAlunos(listaAlunos.filter((aluno) => aluno.perfil === 'ALUNO'));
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
  }, [podeGerenciarMatriculas]);

  useEffect(() => {
    void carregarDados();
  }, [carregarDados]);

  const turmaSelecionada = turmas.find((turma) => turma.id === turmaId);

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
    if (!podeGerenciarMatriculas) {
      setErro('Acesso negado: apenas administradores podem efetivar matrículas.');
      return;
    }
    setSalvando(true);

    const alunoSelecionado = alunos.find((aluno) => aluno.id === alunoId);
    const turmaDoFormulario = turmas.find((turma) => turma.id === turmaId);

    try {
      await matricularAluno({ alunoId, turmaId });
      setAlunoId('');
      setTurmaId('');
      setSucesso(
        `Aluno ${alunoSelecionado?.nome ?? 'selecionado'} matriculado com sucesso na turma ${turmaDoFormulario?.codigo ?? 'selecionada'}!`,
      );

      try {
        setMatriculas(await listarMatriculas());
      } catch (erroAtualizacao) {
        const detalhe =
          erroAtualizacao instanceof Error
            ? erroAtualizacao.message
            : 'erro desconhecido';
        setErro(`Matrícula criada, mas a lista não pôde ser atualizada: ${detalhe}`);
      }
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
        <p>Vincule alunos cadastrados às turmas disponíveis do período letivo.</p>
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
                Selecione um aluno e uma turma para efetivar o vínculo.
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
                <span>Turma</span>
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
                {turmas.map((turma) => (
                  <option key={turma.id} value={turma.id}>
                    {turma.codigo} - {turma.disciplina} ({turma.periodoLetivo})
                  </option>
                ))}
              </select>
            </div>

            {turmaSelecionada && (
              <AlertBanner
                variant="info"
                message={`Período letivo ${turmaSelecionada.periodoLetivo} · Professor titular: ${turmaSelecionada.professorNome ?? turmaSelecionada.professorId}.`}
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
                {turmas.map((turma) => (
                  <option key={turma.id} value={turma.id}>
                    {turma.codigo} — {turma.disciplina}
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
                        {new Date(matricula.criadaEm).toLocaleDateString('pt-BR')}
                      </td>
                      <td>
                        <span className="badge-count">
                          {matricula.ativa ? 'ATIVA' : 'CANCELADA'}
                        </span>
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
