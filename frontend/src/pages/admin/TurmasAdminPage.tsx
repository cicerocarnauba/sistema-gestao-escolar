import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { Modal } from '../../components/ui/Modal';
import { TextField } from '../../components/ui/TextField';
import { useAuth } from '../../contexts/AuthContext';
import { criarTurma, listarTurmas } from '../../services/turmaService';
import { listarUsuarios } from '../../services/usuarioService';
import { TurmaResumo, UsuarioResumo } from '../../types';

export function TurmasAdminPage() {
  const { possuiPerfil } = useAuth();
  const podeGerenciarTurmas = possuiPerfil('ADMIN');
  const [codigo, setCodigo] = useState('');
  const [disciplina, setDisciplina] = useState('');
  const [periodoLetivo, setPeriodoLetivo] = useState('2026.2');
  const [professorId, setProfessorId] = useState('');

  const [professores, setProfessores] = useState<UsuarioResumo[]>([]);
  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [buscaTurma, setBuscaTurma] = useState('');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [exibirCadastro, setExibirCadastro] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);
  const [erroListagem, setErroListagem] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarDadosIniciais = useCallback(async () => {
    if (!podeGerenciarTurmas) {
      setCarregandoDados(false);
      setErroListagem('Acesso negado: apenas administradores podem gerenciar turmas.');
      return;
    }
    setCarregandoDados(true);
    setErroListagem(null);
    try {
      const [listaProfessores, listaTurmas] = await Promise.all([
        listarUsuarios('PROFESSOR'),
        listarTurmas(),
      ]);
      setProfessores(listaProfessores);
      setTurmas(listaTurmas);
      setProfessorId((atual) => atual || listaProfessores[0]?.id || '');
    } catch (err) {
      setErroListagem(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar professores e turmas.',
      );
    } finally {
      setCarregandoDados(false);
    }
  }, [podeGerenciarTurmas]);

  useEffect(() => {
    void carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  const obterRotuloProfessor = useCallback(
    (turma: TurmaResumo): string => {
      if (turma.professorNome) {
        return turma.professorNome;
      }
      const encontrado = professores.find((p) => p.id === turma.professorId);
      return encontrado ? encontrado.nome : turma.professorId;
    },
    [professores],
  );

  const turmasFiltradas = useMemo(() => {
    const termo = buscaTurma.trim().toLocaleLowerCase('pt-BR');
    if (!termo) {
      return turmas;
    }
    return turmas.filter((turma) => {
      const professor = obterRotuloProfessor(turma).toLocaleLowerCase('pt-BR');
      return (
        turma.codigo.toLocaleLowerCase('pt-BR').includes(termo) ||
        turma.disciplina.toLocaleLowerCase('pt-BR').includes(termo) ||
        turma.periodoLetivo.toLocaleLowerCase('pt-BR').includes(termo) ||
        professor.includes(termo)
      );
    });
  }, [buscaTurma, obterRotuloProfessor, turmas]);

  function fecharCadastro() {
    setExibirCadastro(false);
    setErroFormulario(null);
    setCodigo('');
    setDisciplina('');
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (salvando || carregandoDados) return;
    setErroFormulario(null);
    setSucesso(null);

    if (!podeGerenciarTurmas) {
      setErroFormulario('Acesso negado: apenas administradores podem criar turmas.');
      return;
    }

    const codigoLimpo = codigo.trim().toUpperCase();
    const disciplinaLimpa = disciplina.trim();
    const periodoLimpo = periodoLetivo.trim();
    const profLimpo = professorId.trim();

    if (!codigoLimpo) {
      setErroFormulario('O código identificador da turma é obrigatório.');
      return;
    }
    if (!disciplinaLimpa) {
      setErroFormulario('O nome da disciplina é obrigatório.');
      return;
    }
    if (!periodoLimpo) {
      setErroFormulario('O período letivo é obrigatório.');
      return;
    }
    if (!profLimpo) {
      setErroFormulario('Selecione um professor titular responsável pela turma.');
      return;
    }

    setSalvando(true);
    try {
      const novaTurma = await criarTurma({
        codigo: codigoLimpo,
        disciplina: disciplinaLimpa,
        periodoLetivo: periodoLimpo,
        professorId: profLimpo,
      });

      setTurmas((atuais) => [novaTurma, ...atuais]);
      fecharCadastro();
      setBuscaTurma('');
      setSucesso(
        `Turma ${novaTurma.codigo} (${novaTurma.disciplina} — ${novaTurma.periodoLetivo}) criada com sucesso.`,
      );
    } catch (err) {
      setErroFormulario(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar a turma.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section>
      <header className="page-header page-header-row">
        <div>
          <h1>Turmas</h1>
          <p>Consulte as turmas cadastradas e crie novas turmas por período letivo.</p>
        </div>
        <Button
          type="button"
          icon="add"
          aria-haspopup="dialog"
          disabled={!podeGerenciarTurmas || carregandoDados}
          onClick={() => {
            setSucesso(null);
            setExibirCadastro(true);
          }}
        >
          Nova turma
        </Button>
      </header>

      {sucesso && <AlertBanner message={sucesso} variant="success" />}

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <MaterialIcon name="school" className="field-icon" />
              <span>Turmas Cadastradas</span>
            </h2>
            <p className="panel-subtitle">
              Relação de turmas ativas e seus respectivos professores titulares.
            </p>
          </div>
          <div className="panel-actions">
            <span className="badge-count">
              {turmasFiltradas.length}{' '}
              {turmasFiltradas.length === 1 ? 'turma' : 'turmas'}
            </span>
            <Button
              type="button"
              variant="secondary"
              icon="refresh"
              onClick={() => void carregarDadosIniciais()}
              disabled={carregandoDados}
            >
              Atualizar
            </Button>
          </div>
        </div>

        <TextField
          id="buscaTurma"
          name="buscaTurma"
          label="Buscar turma"
          icon="search"
          type="search"
          placeholder="Código, disciplina, período ou professor"
          value={buscaTurma}
          onChange={(e) => setBuscaTurma(e.target.value)}
        />

        {erroListagem && <AlertBanner message={erroListagem} variant="error" />}

        {carregandoDados ? (
          <div className="empty-state">
            <p>Carregando turmas cadastradas...</p>
          </div>
        ) : erroListagem ? null : turmasFiltradas.length === 0 ? (
          <div className="empty-state">
            <MaterialIcon name="class" className="field-icon" />
            <p>
              {buscaTurma.trim()
                ? 'Nenhuma turma encontrada para o filtro informado.'
                : 'Nenhuma turma cadastrada até o momento.'}
            </p>
            <p>
              {buscaTurma.trim()
                ? 'Ajuste o termo de busca para visualizar outras turmas.'
                : 'Clique em Nova turma para criar a primeira turma.'}
            </p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Disciplina</th>
                  <th>Período</th>
                  <th>Professor Titular</th>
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
                    <td>{obterRotuloProfessor(turma)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {exibirCadastro && (
        <Modal
          titulo="Nova turma"
          tituloId="modal-nova-turma-titulo"
          bloqueado={salvando}
          onFechar={fecharCadastro}
        >
          <form onSubmit={handleSubmit} onChange={() => setErroFormulario(null)} noValidate>
            <div className="modal-body">
              {erroFormulario && <AlertBanner message={erroFormulario} variant="error" />}
              <div className="form-row-2">
                <TextField
                  id="codigo"
                  data-modal-autofocus
                  name="codigo"
                  label="Código da Turma"
                  icon="tag"
                  type="text"
                  placeholder="ex.: ARQ2026-T01"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  disabled={salvando}
                  required
                />

                <TextField
                  id="periodoLetivo"
                  name="periodoLetivo"
                  label="Período Letivo"
                  icon="calendar_today"
                  type="text"
                  placeholder="ex.: 2026.2"
                  value={periodoLetivo}
                  onChange={(e) => setPeriodoLetivo(e.target.value)}
                  disabled={salvando}
                  required
                />
              </div>

              <TextField
                id="disciplina"
                name="disciplina"
                label="Disciplina"
                icon="menu_book"
                type="text"
                placeholder="ex.: Arquitetura de Software"
                value={disciplina}
                onChange={(e) => setDisciplina(e.target.value)}
                disabled={salvando}
                required
              />

              <div className="form-field">
                <label htmlFor="professorId" className="label-with-icon">
                  <MaterialIcon name="person" className="field-icon" />
                  <span>Professor Titular Responsável</span>
                </label>
                <select
                  id="professorId"
                  name="professorId"
                  value={professorId}
                  onChange={(e) => setProfessorId(e.target.value)}
                  disabled={salvando || carregandoDados || professores.length === 0}
                  required
                >
                  {professores.length === 0 ? (
                    <option value="">
                      {carregandoDados
                        ? 'Carregando professores...'
                        : 'Nenhum professor cadastrado'}
                    </option>
                  ) : (
                    <>
                      <option value="">Selecione um professor titular...</option>
                      {professores.map((prof) => (
                        <option key={prof.id} value={prof.id}>
                          {prof.nome} ({prof.matricula})
                        </option>
                      ))}
                    </>
                  )}
                </select>
                <span className="field-hint">
                  Apenas o professor titular poderá lançar ou editar notas nesta turma.
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <Button type="button" variant="secondary" onClick={fecharCadastro} disabled={salvando}>
                Cancelar
              </Button>
              <Button type="submit" disabled={salvando || professores.length === 0}>
                {salvando ? 'Criando turma...' : 'Criar turma'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
