import { useMemo, useState } from 'react';
import { useTurmasProfessor } from '../../hooks/useTurmasProfessor';
import { LancarNotaModal } from '../../components/notas/LancarNotaModal';
import { NotasTabela } from '../../components/notas/NotasTabela';
import { TurmaSelectorBar } from '../../components/turmas/TurmaSelectorBar';
import { TurmasLista } from '../../components/turmas/TurmasLista';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { LoadingRows } from '../../components/ui/LoadingRows';
import { MaterialIcon } from '../../components/ui/MaterialIcon';

export function TurmasProfessorPage() {
  const {
    turmas,
    notasPorTurma,
    turmaSelecionada,
    alunosDaTurma,
    notasDaTurma,
    professorEhTitular,
    carregando,
    salvando,
    feedback,
    abrirTurma,
    voltarParaTurmas,
    lancar,
    editar,
  } = useTurmasProfessor();

  const [buscaAluno, setBuscaAluno] = useState('');
  const [modalAberto, setModalAberto] = useState(false);

  const alunosFiltrados = useMemo(() => {
    const termo = buscaAluno.trim().toLowerCase();
    if (!termo) return alunosDaTurma;
    return alunosDaTurma.filter(
      (a) => a.nome.toLowerCase().includes(termo) || a.matricula.toLowerCase().includes(termo),
    );
  }, [alunosDaTurma, buscaAluno]);

  function handleAbrirTurma(turmaId: string) {
    setBuscaAluno('');
    setModalAberto(false);
    abrirTurma(turmaId);
  }

  function handleVoltar() {
    setBuscaAluno('');
    setModalAberto(false);
    voltarParaTurmas();
  }

  // Visão 1 — listagem das turmas vinculadas (RF07)
  if (!turmaSelecionada) {
    return (
      <section>
        <header className="page-header">
          <h1>Minhas Turmas</h1>
          <p>
            Selecione uma turma vinculada para consultar os alunos matriculados e lançar ou editar notas.
          </p>
        </header>

        {feedback && <AlertBanner message={feedback.texto} variant={feedback.variante} />}

        {carregando ? (
          <LoadingRows rotulo="Carregando turmas" />
        ) : (
          <TurmasLista turmas={turmas} notasPorTurma={notasPorTurma} onAbrirTurma={handleAbrirTurma} />
        )}
      </section>
    );
  }

  // Visão 2 — alunos e notas da turma selecionada (RF08)
  return (
    <section>
      <div className="turma-breadcrumb">
        <button type="button" className="turma-back-btn" onClick={handleVoltar}>
          <MaterialIcon name="arrow_back" className="turma-back-icon" />
          <span>Voltar para Minhas Turmas</span>
        </button>
      </div>

      <header className="page-header page-header-row">
        <div>
          <h1>{turmaSelecionada.disciplina}</h1>
          <p>
            Gerencie as avaliações e notas dos alunos matriculados na turma{' '}
            <span className="meta-code">{turmaSelecionada.codigo}</span> ({turmaSelecionada.periodoLetivo}).
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            type="button"
            variant="primary"
            icon="add"
            disabled={!professorEhTitular || alunosDaTurma.length === 0 || salvando}
            onClick={() => setModalAberto(true)}
          >
            Lançar nota
          </Button>
        </div>
      </header>

      {feedback && <AlertBanner message={feedback.texto} variant={feedback.variante} />}

      {!professorEhTitular && (
        <AlertBanner
          variant="error"
          message="Você não é o professor titular desta turma. O lançamento e a edição de notas estão bloqueados (RN02)."
        />
      )}

      <TurmaSelectorBar
        turmas={turmas}
        turmaSelecionadaId={turmaSelecionada.id}
        onSelecionarTurma={handleAbrirTurma}
        buscaAluno={buscaAluno}
        onBuscaAlunoChange={setBuscaAluno}
        totalAlunos={alunosDaTurma.length}
        totalNotas={notasDaTurma.length}
      />

      {modalAberto && professorEhTitular && (
        <LancarNotaModal
          turmaCodigo={turmaSelecionada.codigo}
          turmaDisciplina={turmaSelecionada.disciplina}
          alunos={alunosDaTurma}
          salvando={salvando}
          onLancar={lancar}
          onFechar={() => setModalAberto(false)}
        />
      )}

      <NotasTabela
        alunos={alunosFiltrados}
        notas={notasDaTurma}
        podeEditar={professorEhTitular}
        salvando={salvando}
        buscaAtiva={buscaAluno.trim().length > 0}
        onLancarNota={(alunoId, avaliacao, valor) => lancar({ alunoId, avaliacao, valor })}
        onEditarNota={editar}
      />
    </section>
  );
}
