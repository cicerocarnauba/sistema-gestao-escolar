import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { TurmaProfessor } from '../../types';
import { normalizarTexto } from '../../utils/texto';
import { MaterialIcon } from '../ui/MaterialIcon';

interface TurmaSelectorBarProps {
  turmas: TurmaProfessor[];
  turmaSelecionadaId: string;
  onSelecionarTurma: (turmaId: string) => void;
  buscaAluno: string;
  onBuscaAlunoChange: (valor: string) => void;
  totalAlunos: number;
  totalNotas: number;
  desabilitado?: boolean;
}

function formatarRotuloTurma(turma: TurmaProfessor): string {
  return `${turma.codigo} — ${turma.disciplina} (${turma.periodoLetivo})`;
}

export function TurmaSelectorBar({
  turmas,
  turmaSelecionadaId,
  onSelecionarTurma,
  buscaAluno,
  onBuscaAlunoChange,
  totalAlunos,
  totalNotas,
  desabilitado = false,
}: TurmaSelectorBarProps) {
  const turmaAtual = useMemo(
    () => turmas.find((t) => t.id === turmaSelecionadaId) ?? null,
    [turmas, turmaSelecionadaId],
  );

  const [aberto, setAberto] = useState(false);
  const [termoTurma, setTermoTurma] = useState('');
  const [indiceDestaque, setIndiceDestaque] = useState(0);
  const comboboxRef = useRef<HTMLDivElement>(null);

  const turmasFiltradas = useMemo(() => {
    const termo = normalizarTexto(termoTurma.trim());
    if (!termo) return turmas;
    return turmas.filter((turma) => {
      const textoCompleto = normalizarTexto(
        `${turma.codigo} ${turma.disciplina} ${turma.periodoLetivo}`,
      );
      return textoCompleto.includes(termo);
    });
  }, [turmas, termoTurma]);

  useEffect(() => {
    setIndiceDestaque(0);
  }, [termoTurma, aberto]);

  useEffect(() => {
    function handleClickFora(event: MouseEvent) {
      if (
        comboboxRef.current &&
        !comboboxRef.current.contains(event.target as Node)
      ) {
        setAberto(false);
        setTermoTurma('');
      }
    }
    document.addEventListener('mousedown', handleClickFora);
    return () => document.removeEventListener('mousedown', handleClickFora);
  }, []);

  function selecionar(turma: TurmaProfessor) {
    onSelecionarTurma(turma.id);
    setAberto(false);
    setTermoTurma('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!aberto && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setAberto(true);
      return;
    }
    if (!aberto) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndiceDestaque((prev) =>
        turmasFiltradas.length === 0 ? 0 : (prev + 1) % turmasFiltradas.length,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndiceDestaque((prev) =>
        turmasFiltradas.length === 0
          ? 0
          : (prev - 1 + turmasFiltradas.length) % turmasFiltradas.length,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const alvo = turmasFiltradas[indiceDestaque];
      if (alvo) selecionar(alvo);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setAberto(false);
      setTermoTurma('');
    }
  }

  const valorExibido = aberto
    ? termoTurma
    : turmaAtual
      ? formatarRotuloTurma(turmaAtual)
      : '';

  return (
    <div className="notas-toolbar">
      <div className="notas-toolbar-controls">
        <div className="notas-control-group notas-control-turma" ref={comboboxRef}>
          <label htmlFor="seletor-turma" className="notas-control-label">
            Turma vinculada
          </label>
          <div className="turma-combobox">
            <MaterialIcon name="search" className="notas-search-icon" />
            <input
              id="seletor-turma"
              type="text"
              role="combobox"
              aria-expanded={aberto}
              aria-controls="lista-turmas-opcoes"
              aria-autocomplete="list"
              className="notas-search-input turma-combobox-input"
              placeholder={
                turmas.length === 0
                  ? 'Nenhuma turma vinculada'
                  : 'Pesquisar por código, disciplina ou período...'
              }
              value={valorExibido}
              onFocus={() => {
                if (!desabilitado && turmas.length > 0) {
                  setAberto(true);
                  setTermoTurma('');
                }
              }}
              onChange={(e) => {
                setTermoTurma(e.target.value);
                if (!aberto) setAberto(true);
              }}
              onKeyDown={handleKeyDown}
              disabled={desabilitado || turmas.length === 0}
              autoComplete="off"
            />
            <button
              type="button"
              className="turma-combobox-toggle"
              tabIndex={-1}
              aria-label={aberto ? 'Fechar lista de turmas' : 'Abrir lista de turmas'}
              disabled={desabilitado || turmas.length === 0}
              onClick={() => {
                setAberto((prev) => {
                  if (prev) setTermoTurma('');
                  return !prev;
                });
              }}
            >
              <MaterialIcon
                name={aberto ? 'expand_less' : 'expand_more'}
                className="turma-combobox-chevron"
              />
            </button>

            {aberto && (
              <ul
                id="lista-turmas-opcoes"
                role="listbox"
                className="turma-combobox-list"
              >
                {turmasFiltradas.length === 0 ? (
                  <li className="turma-combobox-empty">
                    Nenhuma turma encontrada.
                  </li>
                ) : (
                  turmasFiltradas.map((turma, idx) => {
                    const selecionada = turma.id === turmaSelecionadaId;
                    const destacada = idx === indiceDestaque;
                    return (
                      <li
                        key={turma.id}
                        role="option"
                        aria-selected={selecionada}
                        className={[
                          'turma-combobox-option',
                          selecionada ? 'turma-combobox-option-selected' : '',
                          destacada ? 'turma-combobox-option-active' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onMouseEnter={() => setIndiceDestaque(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selecionar(turma);
                        }}
                      >
                        <div className="turma-combobox-option-main">
                          <span className="turma-combobox-code mono-value">
                            {turma.codigo}
                          </span>
                          <span className="turma-combobox-name">
                            {turma.disciplina}
                          </span>
                          <span className="turma-combobox-period mono-value">
                            {turma.periodoLetivo}
                          </span>
                        </div>
                        {selecionada && (
                          <MaterialIcon name="check" className="turma-combobox-check" />
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>
        </div>

        <div className="notas-control-group notas-control-busca">
          <label htmlFor="busca-aluno" className="notas-control-label">
            Filtrar aluno
          </label>
          <div className="notas-search-wrapper">
            <MaterialIcon name="search" className="notas-search-icon" />
            <input
              id="busca-aluno"
              type="search"
              className="notas-search-input"
              placeholder="Nome ou matrícula..."
              value={buscaAluno}
              onChange={(e) => onBuscaAlunoChange(e.target.value)}
              disabled={desabilitado || !turmaAtual}
            />
          </div>
        </div>
      </div>

      {turmaAtual && (
        <div className="notas-meta-strip" aria-label="Resumo da turma selecionada">
          <div className="notas-meta-item">
            <span className="notas-meta-label">Código</span>
            <span className="notas-meta-value mono-value">{turmaAtual.codigo}</span>
          </div>
          <div className="notas-meta-item">
            <span className="notas-meta-label">Disciplina</span>
            <span className="notas-meta-value">{turmaAtual.disciplina}</span>
          </div>
          <div className="notas-meta-item">
            <span className="notas-meta-label">Período</span>
            <span className="notas-meta-value mono-value">{turmaAtual.periodoLetivo}</span>
          </div>
          <div className="notas-meta-item">
            <span className="notas-meta-label">Matriculados</span>
            <span className="notas-meta-value mono-value">{totalAlunos}</span>
          </div>
          <div className="notas-meta-item">
            <span className="notas-meta-label">Notas lançadas</span>
            <span className="notas-meta-value mono-value">{totalNotas}</span>
          </div>
        </div>
      )}
    </div>
  );
}
