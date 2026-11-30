import { FormEvent, useState } from 'react';
import { AlunoMatriculado } from '../../types';
import {
  normalizarValorNota,
  sanitizarEntradaNota,
  validarDescricaoAvaliacao,
  validarValorNota,
} from '../../utils/notas';
import { Button } from '../ui/Button';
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
  // [RN04] Apenas alunos com matrícula ativa podem receber nota.
  const alunosAtivos = alunos.filter((a) => a.ativa !== false);
  const [alunoId, setAlunoId] = useState(alunosAtivos[0]?.id ?? '');
  const [avaliacao, setAvaliacao] = useState('');
  const [valorTexto, setValorTexto] = useState('');
  const [erroAluno, setErroAluno] = useState<string | null>(null);
  const [erroAvaliacao, setErroAvaliacao] = useState<string | null>(null);
  const [erroValor, setErroValor] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroAluno(null);
    setErroAvaliacao(null);
    setErroValor(null);

    let valido = true;

    if (!alunoId) {
      setErroAluno('Selecione um aluno matriculado.');
      valido = false;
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

    if (!valido) return;

    const sucesso = await onLancar({
      alunoId,
      avaliacao: avaliacaoLimpa,
      valor: Number(valorNumero.toFixed(2)),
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
            <select
              id="novo-aluno"
              className={erroAluno ? 'notas-select input-error' : 'notas-select'}
              value={alunoId}
              onChange={(e) => {
                setAlunoId(e.target.value);
                setErroAluno(null);
              }}
              disabled={salvando || alunosAtivos.length === 0}
            >
              {alunosAtivos.length === 0 ? (
                <option value="">Nenhum aluno com matrícula ativa</option>
              ) : (
                alunosAtivos.map((aluno) => (
                  <option key={aluno.id} value={aluno.id}>
                    {aluno.matricula} — {aluno.nome}
                  </option>
                ))
              )}
            </select>
            {erroAluno && <span className="field-error-text">{erroAluno}</span>}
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
                autoFocus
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
                  setValorTexto(sanitizarEntradaNota(e.target.value, valorTexto));
                  setErroValor(null);
                }}
                maxLength={5}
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
