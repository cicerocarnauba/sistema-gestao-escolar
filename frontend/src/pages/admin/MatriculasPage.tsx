import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { Modal } from '../../components/ui/Modal';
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
import { mapearMensagemErro } from '../../utils/erros';

interface FalhaMatricula {
  alunoId: string;
  nome: string;
  mensagem: string;
}

export function MatriculasPage() {
  const { possuiPerfil } = useAuth();
  const podeGerenciarMatriculas = possuiPerfil('ADMIN');
  const [alunos, setAlunos] = useState<UsuarioResumo[]>([]);
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [matriculas, setMatriculas] = useState<MatriculaDetalhada[]>([]);
  const [alunosSelecionados, setAlunosSelecionados] = useState<string[]>([]);
  const [buscaSelecao, setBuscaSelecao] = useState('');
  const [turmaId, setTurmaId] = useState('');
  const [filtroTurma, setFiltroTurma] = useState('');
  const [buscaAluno, setBuscaAluno] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [exibirCadastro, setExibirCadastro] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [falhas, setFalhas] = useState<FalhaMatricula[]>([]);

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
  const alunosJaMatriculados = new Set(
    matriculas
      .filter((matricula) => matricula.turmaId === turmaId && matricula.ativa)
      .map((matricula) => matricula.alunoId),
  );
  const idsSelecionados = new Set(alunosSelecionados.filter((id) => !alunosJaMatriculados.has(id)));
  const totalSelecionados = idsSelecionados.size;
  const termoSelecao = buscaSelecao.trim().toLocaleLowerCase('pt-BR');
  const alunosVisiveis = alunos.filter(({ id, nome, matricula }) =>
    !alunosJaMatriculados.has(id) &&
    [nome, matricula].some((valor) => valor.toLocaleLowerCase('pt-BR').includes(termoSelecao)),
  );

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

  function selecionarTurma(id: string) {
    setTurmaId(id);
    setAlunosSelecionados([]);
    setBuscaSelecao('');
    setFalhas([]);
    setErro(null);
    setSucesso(null);
  }

  function alternarAluno(id: string) {
    setAlunosSelecionados((atuais) =>
      atuais.includes(id) ? atuais.filter((alunoId) => alunoId !== id) : [...atuais, id],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!podeGerenciarMatriculas || !turmaSelecionada || !totalSelecionados || salvando || carregandoDados) {
      return;
    }

    setErro(null);
    setSucesso(null);
    setFalhas([]);
    setSalvando(true);

    const falhasDoEnvio: FalhaMatricula[] = [];
    const alunosDoEnvio = alunos.filter(({ id }) => idsSelecionados.has(id));

    try {
      for (const aluno of alunosDoEnvio) {
        try {
          await matricularAluno({ alunoId: aluno.id, turmaId });
        } catch (err) {
          falhasDoEnvio.push({
            alunoId: aluno.id,
            nome: aluno.nome,
            mensagem: mapearMensagemErro(err),
          });
        }
      }

      const totalMatriculados = alunosDoEnvio.length - falhasDoEnvio.length;
      if (totalMatriculados > 0) {
        setSucesso(
          totalMatriculados === 1
            ? `1 aluno matriculado com sucesso na turma ${turmaSelecionada.codigo}.`
            : `${totalMatriculados} alunos matriculados com sucesso na turma ${turmaSelecionada.codigo}.`,
        );
        setFiltroTurma(turmaId);
        setBuscaAluno('');
      }
      setFalhas(falhasDoEnvio);
      const idsComFalha = falhasDoEnvio.map(({ alunoId }) => alunoId);
      setAlunosSelecionados(idsComFalha);
      setBuscaSelecao('');

      try {
        const atualizadas = await listarMatriculas();
        setMatriculas(atualizadas);
        const ativos = new Set(
          atualizadas.filter((item) => item.turmaId === turmaId && item.ativa).map((item) => item.alunoId),
        );
        setAlunosSelecionados((atuais) => atuais.filter((id) => !ativos.has(id)));
      } catch {
        setErro('Não foi possível atualizar a lista de matrículas. Use Atualizar na página para tentar novamente.');
      }

      if (falhasDoEnvio.length === 0) setExibirCadastro(false);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section>
      <header className="page-header page-header-row">
        <div>
          <h1>Matrículas</h1>
          <p>Consulte as matrículas e vincule alunos às turmas disponíveis.</p>
        </div>
        <Button
          type="button"
          icon="person_add"
          aria-haspopup="dialog"
          disabled={!podeGerenciarMatriculas || carregandoDados}
          onClick={() => {
            selecionarTurma('');
            setExibirCadastro(true);
          }}
        >
          Nova matrícula
        </Button>
      </header>

      {!exibirCadastro && erro && <AlertBanner message={erro} variant="error" />}
      {!exibirCadastro && sucesso && <AlertBanner message={sucesso} variant="success" />}

      <div className="panel matricula-lista">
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
          <div className="panel-actions">
            <span className="badge-count">
              {matriculasFiltradas.length}{' '}
              {matriculasFiltradas.length === 1 ? 'matrícula' : 'matrículas'}
            </span>
            <Button
              type="button"
              variant="secondary"
              icon="refresh"
              onClick={() => void carregarDados()}
              disabled={carregandoDados || salvando}
            >
              Atualizar
            </Button>
          </div>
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
            <p>Ajuste os filtros ou clique em Nova matrícula.</p>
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

      {exibirCadastro && (
        <Modal
          titulo="Nova matrícula"
          tituloId="modal-nova-matricula-titulo"
          subtitulo="Escolha a turma e marque os alunos que deseja matricular."
          bloqueado={salvando}
          onFechar={() => setExibirCadastro(false)}
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-body">
              {erro && <AlertBanner message={erro} variant="error" />}
              {sucesso && <AlertBanner message={sucesso} variant="success" />}
              {falhas.length > 0 && (
                <div className="matricula-falhas alert-error" role="alert">
                  <strong>{falhas.length === 1 ? 'Matrícula não concluída' : 'Matrículas não concluídas'}</strong>
                  <ul>
                    {falhas.map(({ alunoId, nome, mensagem }) => (
                      <li key={alunoId}><strong>{nome}</strong> — {mensagem}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="form-field">
                <label htmlFor="turmaId" className="label-with-icon">
                  <MaterialIcon name="class" className="field-icon" />
                  <span>Turma</span>
                </label>
                <select
                  id="turmaId"
                  data-modal-autofocus
                  name="turmaId"
                  value={turmaId}
                  onChange={(event) => selecionarTurma(event.target.value)}
                  disabled={salvando || carregandoDados || turmas.length === 0}
                  required
                >
                  <option value="">
                    {turmas.length ? 'Selecione uma turma...' : 'Nenhuma turma cadastrada'}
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

              {turmaSelecionada && (
                <fieldset className="matricula-alunos" disabled={salvando || carregandoDados}>
                  <legend>Alunos</legend>
                  <TextField
                    id="buscaSelecaoMatricula"
                    label="Buscar alunos para matricular"
                    type="search"
                    placeholder="Nome ou matrícula"
                    value={buscaSelecao}
                    onChange={(event) => setBuscaSelecao(event.target.value)}
                  />
                  {alunosVisiveis.length > 0 ? (
                    <ul className="matricula-opcoes">
                      {alunosVisiveis.map(({ id, nome, matricula }) => (
                        <li key={id}>
                          <label className="matricula-opcao">
                            <input
                              type="checkbox"
                              value={id}
                              checked={idsSelecionados.has(id)}
                              onChange={() => alternarAluno(id)}
                            />
                            <span>
                              <strong>{nome}</strong>
                              <small className="meta-code">{matricula}</small>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="field-hint">
                      {termoSelecao
                        ? 'Nenhum aluno disponível corresponde à busca.'
                        : 'Nenhum aluno disponível para matricular nesta turma.'}
                    </p>
                  )}
                  <p className="matricula-selecao-total" aria-live="polite">
                    {totalSelecionados === 1 ? '1 aluno selecionado' : `${totalSelecionados} alunos selecionados`}
                  </p>
                </fieldset>
              )}
            </div>
            <div className="modal-footer">
              <Button type="button" variant="secondary" onClick={() => setExibirCadastro(false)} disabled={salvando}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!turmaSelecionada || !totalSelecionados || salvando || carregandoDados}
              >
                {salvando
                  ? 'Matriculando...'
                  : totalSelecionados === 1 ? 'Matricular aluno' : 'Matricular alunos'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
