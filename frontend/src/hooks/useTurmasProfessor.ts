import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { editarNota, lancarNota } from '../services/notaService';
import { listarTurmasProfessor } from '../services/turmaService';
import { AlunoMatriculado, Nota, TurmaProfessor } from '../types';
import { mapearMensagemErro } from '../utils/erros';
import { validarValorNota } from '../utils/notas';

export interface FeedbackMensagem {
  variante: 'error' | 'success' | 'info';
  texto: string;
}

export interface NovaNotaDados {
  alunoId: string;
  avaliacao: string;
  valor: number;
}

/**
 * Estado e ações da área do professor (RF07 + RF08).
 * Consome AcademicoController (GET /turmas) e AvaliacaoController (POST/PUT /notas).
 */
export function useTurmasProfessor() {
  const { usuario } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [turmas, setTurmas] = useState<TurmaProfessor[]>([]);
  const [notasPorTurma, setNotasPorTurma] = useState<Record<string, Nota[]>>({});
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMensagem | null>(null);

  const turmaSelecionadaId = searchParams.get('turmaId') ?? '';

  useEffect(() => {
    if (!usuario) return;
    let cancelado = false;
    setCarregando(true);

    listarTurmasProfessor(usuario.id, usuario.nome)
      .then((lista) => {
        if (cancelado) return;
        setTurmas(lista);
        const mapa: Record<string, Nota[]> = {};
        for (const turma of lista) mapa[turma.id] = turma.notas ?? [];
        setNotasPorTurma(mapa);
      })
      .catch((err) => {
        if (!cancelado) setFeedback({ variante: 'error', texto: mapearMensagemErro(err) });
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [usuario]);

  const turmaSelecionada = useMemo(
    () => turmas.find((t) => t.id === turmaSelecionadaId) ?? null,
    [turmas, turmaSelecionadaId],
  );

  const alunosDaTurma: AlunoMatriculado[] = useMemo(
    () => turmaSelecionada?.alunos ?? [],
    [turmaSelecionada],
  );

  const notasDaTurma = useMemo(
    () => (turmaSelecionada ? (notasPorTurma[turmaSelecionada.id] ?? []) : []),
    [turmaSelecionada, notasPorTurma],
  );

  // [RN02] Apenas o professor titular da turma pode lançar ou alterar notas.
  const professorEhTitular = Boolean(
    turmaSelecionada && usuario && turmaSelecionada.professorId === usuario.id,
  );

  const abrirTurma = useCallback(
    (turmaId: string) => {
      setFeedback(null);
      setSearchParams({ turmaId });
    },
    [setSearchParams],
  );

  const voltarParaTurmas = useCallback(() => {
    setFeedback(null);
    setSearchParams({});
  }, [setSearchParams]);

  function validarPermissoes(valor: number, alunoId?: string): string | null {
    if (!professorEhTitular) {
      return 'Apenas o professor titular desta turma pode lançar ou editar notas (RN02).';
    }
    if (alunoId) {
      const aluno = alunosDaTurma.find((a) => a.id === alunoId);
      if (!aluno || aluno.ativa === false) {
        return 'Só é permitido lançar notas para alunos com matrícula ativa na turma (RN04).';
      }
    }
    return validarValorNota(valor);
  }

  /** POST /notas — retorna true quando a nota foi salva. */
  async function lancar(dados: NovaNotaDados): Promise<boolean> {
    if (!turmaSelecionada) return false;
    setFeedback(null);

    const erro = validarPermissoes(dados.valor, dados.alunoId);
    if (erro) {
      setFeedback({ variante: 'error', texto: erro });
      return false;
    }

    setSalvando(true);
    try {
      const salva = await lancarNota({ turmaId: turmaSelecionada.id, ...dados });
      setNotasPorTurma((prev) => ({
        ...prev,
        [turmaSelecionada.id]: [...(prev[turmaSelecionada.id] ?? []), salva],
      }));
      const aluno = alunosDaTurma.find((a) => a.id === dados.alunoId);
      setFeedback({
        variante: 'success',
        texto: `Nota de ${dados.avaliacao} lançada para ${aluno?.nome ?? 'o aluno'}.`,
      });
      return true;
    } catch (err) {
      setFeedback({ variante: 'error', texto: mapearMensagemErro(err) });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  /** PUT /notas/:id — retorna true quando a nota foi atualizada. */
  async function editar(nota: Nota, avaliacao: string, valor: number): Promise<boolean> {
    if (!turmaSelecionada) return false;
    setFeedback(null);

    const erro = validarPermissoes(valor);
    if (erro) {
      setFeedback({ variante: 'error', texto: erro });
      return false;
    }

    setSalvando(true);
    try {
      const atualizada = await editarNota(nota.id, {
        turmaId: nota.turmaId,
        alunoId: nota.alunoId,
        avaliacao,
        valor,
      });
      setNotasPorTurma((prev) => ({
        ...prev,
        [turmaSelecionada.id]: (prev[turmaSelecionada.id] ?? []).map((n) =>
          n.id === nota.id ? atualizada : n,
        ),
      }));
      setFeedback({ variante: 'success', texto: `Nota de ${avaliacao} atualizada com sucesso.` });
      return true;
    } catch (err) {
      setFeedback({ variante: 'error', texto: mapearMensagemErro(err) });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  return {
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
  };
}
