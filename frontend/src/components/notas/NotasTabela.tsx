import { useState } from 'react';
import { AlunoMatriculado, Nota } from '../../types';
import { calcularResumoBoletim, formatarMedia, formatarNota } from '../../utils/notas';
import { MaterialIcon } from '../ui/MaterialIcon';
import { NotaInlineEditor } from './NotaInlineEditor';
import { EmptyState } from '../ui/EmptyState';
import { StatusBadge } from '../ui/StatusBadge';

interface NotasTabelaProps {
  alunos: AlunoMatriculado[];
  notas: Nota[];
  podeEditar: boolean;
  salvando: boolean;
  buscaAtiva: boolean;
  onLancarNota: (alunoId: string, avaliacao: string, valor: number) => Promise<boolean>;
  onEditarNota: (nota: Nota, avaliacao: string, valor: number) => Promise<boolean>;
}

export function NotasTabela({
  alunos,
  notas,
  podeEditar,
  salvando,
  buscaAtiva,
  onLancarNota,
  onEditarNota,
}: NotasTabelaProps) {
  const [editandoNotaId, setEditandoNotaId] = useState<string | null>(null);
  const [adicionandoParaAlunoId, setAdicionandoParaAlunoId] = useState<string | null>(null);

  if (alunos.length === 0) {
    return (
      <EmptyState
        icone={buscaAtiva ? 'search_off' : 'group_off'}
        titulo={
          buscaAtiva
            ? 'Nenhum aluno encontrado para o filtro informado.'
            : 'Nenhum aluno matriculado nesta turma.'
        }
        descricao={
          buscaAtiva
            ? 'Verifique o nome ou número de matrícula digitado e tente novamente.'
            : 'A secretaria precisa matricular alunos nesta turma antes do lançamento de notas.'
        }
      />
    );
  }

  return (
    <div className="notas-table-wrapper">
      <table className="notas-table">
        <thead>
          <tr>
            <th scope="col" className="col-matricula">Matrícula</th>
            <th scope="col" className="col-aluno">Aluno</th>
            <th scope="col" className="col-notas">Avaliações e notas</th>
            <th scope="col" className="col-media">Média</th>
            <th scope="col" className="col-situacao">Situação</th>
          </tr>
        </thead>
        <tbody>
          {alunos.map((aluno) => {
            const notasAluno = notas.filter((n) => n.alunoId === aluno.id);
            const { media, situacao } = calcularResumoBoletim(notasAluno);
            const matriculaAtiva = aluno.ativa !== false;
            const habilitadoParaAluno = podeEditar && matriculaAtiva;

            return (
              <tr key={aluno.id}>
                <td className="col-matricula mono-value">{aluno.matricula}</td>

                <td className="col-aluno">
                  <div className="aluno-cell">
                    <span className="aluno-nome">{aluno.nome}</span>
                    {!matriculaAtiva && (
                      <span className="matricula-inativa-tag">Matrícula inativa</span>
                    )}
                  </div>
                </td>

                <td className="col-notas">
                  <div className="notas-chips-area">
                    {notasAluno.map((nota) =>
                      editandoNotaId === nota.id ? (
                        <NotaInlineEditor
                          key={nota.id}
                          modo="editar"
                          avaliacaoInicial={nota.avaliacao}
                          valorInicial={formatarNota(nota.valor, 2)}
                          salvando={salvando}
                          onSalvar={async ({ avaliacao, valor }) => {
                            const ok = await onEditarNota(nota, avaliacao, valor);
                            if (ok) setEditandoNotaId(null);
                          }}
                          onCancelar={() => setEditandoNotaId(null)}
                        />
                      ) : (
                        <div key={nota.id} className="nota-chip">
                          <span className="nota-chip-label">{nota.avaliacao}</span>
                          <span className="nota-chip-valor mono-value">
                            {formatarNota(nota.valor, 2)}
                          </span>
                          {habilitadoParaAluno && (
                            <button
                              type="button"
                              className="nota-chip-edit"
                              onClick={() => {
                                setAdicionandoParaAlunoId(null);
                                setEditandoNotaId(nota.id);
                              }}
                              disabled={salvando}
                              title={`Editar nota ${nota.avaliacao}`}
                              aria-label={`Editar nota ${nota.avaliacao} de ${aluno.nome}`}
                            >
                              <MaterialIcon name="edit" className="nota-chip-edit-icon" />
                            </button>
                          )}
                        </div>
                      ),
                    )}

                    {adicionandoParaAlunoId === aluno.id ? (
                      <NotaInlineEditor
                        modo="criar"
                        avaliacaoInicial={`AV${notasAluno.length + 1}`}
                        salvando={salvando}
                        onSalvar={async ({ avaliacao, valor }) => {
                          const ok = await onLancarNota(aluno.id, avaliacao, valor);
                          if (ok) setAdicionandoParaAlunoId(null);
                        }}
                        onCancelar={() => setAdicionandoParaAlunoId(null)}
                      />
                    ) : (
                      habilitadoParaAluno && (
                        <button
                          type="button"
                          className="nota-add-inline-btn"
                          onClick={() => {
                            setEditandoNotaId(null);
                            setAdicionandoParaAlunoId(aluno.id);
                          }}
                          disabled={salvando}
                        >
                          <MaterialIcon name="add" className="nota-add-inline-icon" />
                          <span>Nota</span>
                        </button>
                      )
                    )}

                    {notasAluno.length === 0 && !habilitadoParaAluno && (
                      <span className="notas-sem-registro">Sem notas lançadas</span>
                    )}
                  </div>
                </td>

                <td className="col-media mono-value">
                  {media !== null ? formatarMedia(media) : '—'}
                </td>

                <td className="col-situacao">
                  <StatusBadge situacao={situacao} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
