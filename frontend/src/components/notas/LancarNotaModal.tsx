import { FormEvent, KeyboardEvent, useId, useRef, useState } from 'react';
import { AlunoMatriculado } from '../../types';
import {
  normalizarValorNota,
  validarDescricaoAvaliacao,
  validarValorNota,
} from '../../utils/notas';
import { normalizarTexto } from '../../utils/texto';
import { Button } from '../ui/Button';
import { MaterialIcon } from '../ui/MaterialIcon';
import { Modal } from '../ui/Modal';

interface LancarNotaModalProps {
  turmaCodigo: string;
  turmaDisciplina: string;
  alunos: AlunoMatriculado[];
  salvando: boolean;
  onLancar: (dados: { alunoId: string; avaliacao: string; valor: number }) => Promise<boolean>;
  onFechar: () => void;
}

export function LancarNotaModal({
  turmaCodigo,
  turmaDisciplina,
  alunos,
  salvando,
  onLancar,
  onFechar,
}: LancarNotaModalProps) {
  const alunosAtivos = alunos.filter((a) => a.ativa !== false);
  const [alunoId, setAlunoId] = useState(alunosAtivos[0]?.id ?? '');
  const [buscaAluno, setBuscaAluno] = useState('');
  const [listaAberta, setListaAberta] = useState(false);
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const campoAluno = useRef<HTMLInputElement>(null);
  const listaAlunos = useRef<HTMLUListElement>(null);
  const listaId = useId();
  const [avaliacao, setAvaliacao] = useState('');
  const [valorTexto, setValorTexto] = useState('');
  const [erroAluno, setErroAluno] = useState<string | null>(null);
  const [erroAvaliacao, setErroAvaliacao] = useState<string | null>(null);
  const [erroValor, setErroValor] = useState<string | null>(null);

  const alunoSelecionado = alunosAtivos.find((aluno) => aluno.id === alunoId);
  const termo = normalizarTexto(buscaAluno.trim());
  const opcoes = alunosAtivos.filter((aluno) =>
    normalizarTexto(`${aluno.matricula} ${aluno.nome}`).includes(termo),
  );
  const desabilitarAluno = salvando || alunosAtivos.length === 0;
  const mostrarLista = listaAberta && !desabilitarAluno;
  const opcaoAtiva = mostrarLista ? opcoes[indiceAtivo] : undefined;

  function selecionarAluno(aluno: AlunoMatriculado) {
    setAlunoId(aluno.id);
    setBuscaAluno('');
    setListaAberta(false);
    setErroAluno(null);
  }

  function navegarAlunos(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!opcoes.length) return;
      const passo = event.key === 'ArrowDown' ? 1 : -1;
      const inicio = passo === 1 ? 0 : opcoes.length - 1;
      const proximo = mostrarLista
        ? (indiceAtivo + passo + opcoes.length) % opcoes.length
        : inicio;
      setIndiceAtivo(proximo);
      setListaAberta(true);
      listaAlunos.current?.children[proximo]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && mostrarLista) {
      event.preventDefault();
      if (opcaoAtiva) selecionarAluno(opcaoAtiva);
    } else if (event.key === 'Escape' && mostrarLista) {
      event.preventDefault();
      setListaAberta(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroAluno(null);
    setErroAvaliacao(null);
    setErroValor(null);

    let valido = true;

    if (!alunoSelecionado) {
      setErroAluno('Selecione um aluno matriculado.');
    }

    const avaliacaoLimpa = avaliacao.trim();
    const erroDesc = validarDescricaoAvaliacao(avaliacaoLimpa);
    if (erroDesc) {
      setErroAvaliacao(erroDesc);
      valido = false;
    }

    const valorNumero = normalizarValorNota(valorTexto);
    const erroIntervalo = validarValorNota(valorNumero);
    if (erroIntervalo) {
      setErroValor(erroIntervalo);
      valido = false;
    }

    if (!valido || !alunoSelecionado) return;

    const sucesso = await onLancar({
      alunoId: alunoSelecionado.id,
      avaliacao: avaliacaoLimpa,
      valor: valorNumero,
    });
    if (sucesso) onFechar();
  }

  return (
    <Modal
      titulo="Lançar nota"
      tituloId="modal-lancar-nota-titulo"
      subtitulo={
        <>
          <span className="mono-value">{turmaCodigo}</span> — {turmaDisciplina}
        </>
      }
      bloqueado={salvando}
      onFechar={onFechar}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <div className="notas-field">
            <label htmlFor="novo-aluno">Aluno matriculado</label>
            <div className="turma-combobox">
              <input
                ref={campoAluno}
                id="novo-aluno"
                type="text"
                role="combobox"
                aria-expanded={mostrarLista}
                aria-controls={mostrarLista ? listaId : undefined}
                aria-autocomplete="list"
                aria-activedescendant={opcaoAtiva ? `${listaId}-${indiceAtivo}` : undefined}
                aria-invalid={!!erroAluno}
                aria-describedby={erroAluno ? 'novo-aluno-erro' : undefined}
                className={`notas-input turma-combobox-input${erroAluno ? ' input-error' : ''}`}
                value={alunoSelecionado
                  ? `${alunoSelecionado.matricula} — ${alunoSelecionado.nome}`
                  : buscaAluno}
                placeholder={alunosAtivos.length ? 'Nome ou matrícula...' : 'Nenhum aluno com matrícula ativa'}
                autoComplete="off"
                disabled={desabilitarAluno}
                onFocus={(event) => event.currentTarget.select()}
                onClick={(event) => {
                  if (!mostrarLista && alunoSelecionado) event.currentTarget.select();
                  setListaAberta(true);
                }}
                onBlur={() => setListaAberta(false)}
                onChange={(event) => {
                  setAlunoId('');
                  setBuscaAluno(event.target.value);
                  setIndiceAtivo(0);
                  setListaAberta(true);
                  setErroAluno(null);
                }}
                onKeyDown={navegarAlunos}
              />
              <button
                type="button"
                tabIndex={-1}
                className="turma-combobox-toggle"
                aria-label={mostrarLista ? 'Fechar lista de alunos' : 'Abrir lista de alunos'}
                disabled={desabilitarAluno}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  campoAluno.current?.focus();
                  setIndiceAtivo(0);
                  setListaAberta(!mostrarLista);
                }}
              >
                <MaterialIcon name={mostrarLista ? 'expand_less' : 'expand_more'} />
              </button>
              {mostrarLista && (
                <ul ref={listaAlunos} id={listaId} role="listbox" aria-label="Alunos matriculados" className="turma-combobox-list">
                  {!opcoes.length && (
                    <li role="presentation" className="turma-combobox-empty">Nenhum aluno encontrado.</li>
                  )}
                  {opcoes.map((aluno, indice) => (
                    <li
                      key={aluno.id}
                      id={`${listaId}-${indice}`}
                      role="option"
                      aria-selected={aluno.id === alunoId}
                      className={`turma-combobox-option${indice === indiceAtivo ? ' turma-combobox-option-active' : ''}`}
                      onMouseEnter={() => setIndiceAtivo(indice)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selecionarAluno(aluno)}
                    >
                      <span className="turma-combobox-option-main">
                        <span className="turma-combobox-code mono-value">{aluno.matricula}</span>
                        <span className="turma-combobox-name">{aluno.nome}</span>
                      </span>
                      {aluno.id === alunoId && <MaterialIcon name="check" className="turma-combobox-check" />}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {erroAluno && <span id="novo-aluno-erro" className="field-error-text">{erroAluno}</span>}
          </div>

          <div className="lancar-nota-row">
            <div className="notas-field">
              <label htmlFor="nova-avaliacao">Avaliação</label>
              <input
                id="nova-avaliacao"
                type="text"
                className={erroAvaliacao ? 'notas-input input-error' : 'notas-input'}
                placeholder="ex.: AV1, AV2, Trabalho"
                value={avaliacao}
                onChange={(e) => {
                  setAvaliacao(e.target.value);
                  setErroAvaliacao(null);
                }}
                disabled={salvando}
                data-modal-autofocus
                maxLength={60}
              />
              {erroAvaliacao && <span className="field-error-text">{erroAvaliacao}</span>}
            </div>

            <div className="notas-field">
              <label htmlFor="novo-valor">Nota (0,0 a 10,0)</label>
              <input
                id="novo-valor"
                type="text"
                inputMode="decimal"
                className={erroValor ? 'notas-input mono-value input-error' : 'notas-input mono-value'}
                placeholder="8,5"
                value={valorTexto}
                onChange={(e) => {
                  setValorTexto(e.target.value);
                  setErroValor(null);
                }}
                disabled={salvando}
              />
              {erroValor && <span className="field-error-text">{erroValor}</span>}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <Button type="button" variant="secondary" onClick={onFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            icon="check"
            disabled={salvando || alunosAtivos.length === 0}
          >
            {salvando ? 'Salvando...' : 'Salvar nota'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
