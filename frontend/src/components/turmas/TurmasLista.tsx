import { useMemo, useState } from 'react';
import { Nota, TurmaProfessor } from '../../types';
import { normalizarTexto } from '../../utils/texto';
import { EmptyState } from '../ui/EmptyState';
import { MaterialIcon } from '../ui/MaterialIcon';

interface TurmasListaProps {
  turmas: TurmaProfessor[];
  notasPorTurma: Record<string, Nota[]>;
  onAbrirTurma: (turmaId: string) => void;
}

export function TurmasLista({
  turmas,
  notasPorTurma,
  onAbrirTurma,
}: TurmasListaProps) {
  const [buscaTurma, setBuscaTurma] = useState('');

  const turmasFiltradas = useMemo(() => {
    const termo = normalizarTexto(buscaTurma.trim());
    if (!termo) return turmas;
    return turmas.filter((turma) =>
      normalizarTexto(`${turma.codigo} ${turma.disciplina} ${turma.periodoLetivo}`).includes(termo),
    );
  }, [turmas, buscaTurma]);

  return (
    <div className="turmas-list-section">
      <div className="turmas-list-toolbar">
        <div className="notas-control-group turmas-search-box">
          <label htmlFor="busca-turmas" className="notas-control-label">
            Pesquisar turma
          </label>
          <div className="notas-search-wrapper">
            <MaterialIcon name="search" className="notas-search-icon" />
            <input
              id="busca-turmas"
              type="search"
              className="notas-search-input"
              placeholder="Código, disciplina ou período letivo..."
              value={buscaTurma}
              onChange={(e) => setBuscaTurma(e.target.value)}
            />
          </div>
        </div>

        <span className="turmas-count-label mono-value">
          {turmasFiltradas.length}{' '}
          {turmasFiltradas.length === 1 ? 'turma' : 'turmas'}
        </span>
      </div>

      {turmasFiltradas.length === 0 ? (
        <EmptyState
          icone={buscaTurma.trim() ? 'search_off' : 'school'}
          titulo={
            buscaTurma.trim()
              ? 'Nenhuma turma encontrada para a pesquisa.'
              : 'Nenhuma turma vinculada ao seu perfil.'
          }
          descricao={
            buscaTurma.trim()
              ? 'Tente buscar por outro código, nome de disciplina ou período letivo.'
              : 'Quando a secretaria vincular uma turma ao seu perfil de professor titular, ela aparecerá aqui.'
          }
        />
      ) : (
        <div className="notas-table-wrapper">
          <table className="notas-table turmas-table">
            <thead>
              <tr>
                <th scope="col" className="col-codigo">Código</th>
                <th scope="col">Disciplina</th>
                <th scope="col" className="col-periodo">Período</th>
                <th scope="col" className="col-contagem">Matriculados</th>
                <th scope="col" className="col-contagem">Notas lançadas</th>
                <th scope="col" className="col-acao">Ação</th>
              </tr>
            </thead>
            <tbody>
              {turmasFiltradas.map((turma) => {
                const totalAlunos = turma.alunos?.length ?? 0;
                const totalNotas = (notasPorTurma[turma.id] ?? turma.notas ?? []).length;

                return (
                  <tr
                    key={turma.id}
                    className="turma-row-clickable"
                    onClick={() => onAbrirTurma(turma.id)}
                  >
                    <td className="col-codigo mono-value">{turma.codigo}</td>
                    <td className="col-disciplina">{turma.disciplina}</td>
                    <td className="col-periodo mono-value">{turma.periodoLetivo}</td>
                    <td className="col-contagem mono-value">{totalAlunos}</td>
                    <td className="col-contagem mono-value">{totalNotas}</td>
                    <td className="col-acao">
                      <button
                        type="button"
                        className="turma-open-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAbrirTurma(turma.id);
                        }}
                      >
                        <span>Gerenciar notas</span>
                        <MaterialIcon name="arrow_forward" className="turma-open-icon" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
