import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { TextField } from '../../components/ui/TextField';
import { useAuth } from '../../contexts/AuthContext';
import { criarTurma, listarTurmas, listarUsuarios } from '../../services/turmaService';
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
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarDadosIniciais = useCallback(async () => {
    if (!podeGerenciarTurmas) {
      setCarregandoDados(false);
      setErro('Acesso negado: apenas administradores podem gerenciar turmas.');
      return;
    }
    setCarregandoDados(true);
    try {
      const [listaProfessores, listaTurmas] = await Promise.all([
        listarUsuarios('PROFESSOR'),
        listarTurmas(),
      ]);
      setProfessores(listaProfessores);
      setTurmas(listaTurmas);
      setProfessorId((atual) => atual || listaProfessores[0]?.id || '');
    } catch (err) {
      setErro(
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    if (!podeGerenciarTurmas) {
      setErro('Acesso negado: apenas administradores podem criar turmas.');
      return;
    }

    const codigoLimpo = codigo.trim().toUpperCase();
    const disciplinaLimpa = disciplina.trim();
    const periodoLimpo = periodoLetivo.trim();
    const profLimpo = professorId.trim();

    if (!codigoLimpo) {
      setErro('O código identificador da turma é obrigatório.');
      return;
    }
    if (!disciplinaLimpa) {
      setErro('O nome da disciplina é obrigatório.');
      return;
    }
    if (!periodoLimpo) {
      setErro('O período letivo é obrigatório.');
      return;
    }
    if (!profLimpo) {
      setErro('Selecione um professor titular responsável pela turma.');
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
      setCodigo('');
      setDisciplina('');
      setSucesso(
        `Turma ${novaTurma.codigo} (${novaTurma.disciplina} — ${novaTurma.periodoLetivo}) criada com sucesso.`,
      );
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar a turma.',
      );
    } finally {
      setSalvando(false);
    }
  }

  function obterRotuloProfessor(turma: TurmaResumo): string {
    if (turma.professorNome) {
      return turma.professorNome;
    }
    const encontrado = professores.find((p) => p.id === turma.professorId);
    return encontrado ? encontrado.nome : turma.professorId;
  }

  return (
    <section>
      <header className="page-header">
        <h1>Turmas</h1>
        <p>
          Criação e gerenciamento administrativo de turmas com código identificador, disciplina,
          período letivo e professor titular responsável.
        </p>
      </header>

      <div className="admin-split-grid">
        {/* Formulário de Criação de Turma — RF04 (POST /turmas) */}
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                <MaterialIcon name="add_box" className="field-icon" />
                <span>Nova Turma</span>
              </h2>
              <p className="panel-subtitle">Cadastre uma nova oferta de disciplina no período.</p>
            </div>
          </div>

          {erro && <AlertBanner message={erro} variant="error" />}
          {sucesso && <AlertBanner message={sucesso} variant="success" />}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row-2">
              <TextField
                id="codigo"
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
                RN02: Apenas o professor titular poderá lançar ou editar notas nesta turma.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              icon="save"
              fullWidth
              disabled={salvando || carregandoDados}
            >
              {salvando ? 'Cadastrando turma...' : 'Criar Turma'}
            </Button>
          </form>
        </div>

        {/* Listagem de Turmas Cadastradas */}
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
            <span className="badge-count">
              {turmas.length} {turmas.length === 1 ? 'turma' : 'turmas'}
            </span>
          </div>

          {carregandoDados ? (
            <div className="empty-state">
              <p>Carregando turmas cadastradas...</p>
            </div>
          ) : turmas.length === 0 ? (
            <div className="empty-state">
              <MaterialIcon name="class" className="field-icon" />
              <p>Nenhuma turma cadastrada até o momento.</p>
              <p>Utilize o formulário ao lado para criar a primeira turma.</p>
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
                  {turmas.map((turma) => (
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
      </div>
    </section>
  );
}
