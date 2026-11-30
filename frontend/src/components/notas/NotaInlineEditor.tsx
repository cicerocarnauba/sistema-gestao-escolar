import { FormEvent, KeyboardEvent, useState } from 'react';
import {
  normalizarValorNota,
  sanitizarEntradaNota,
  validarDescricaoAvaliacao,
  validarValorNota,
} from '../../utils/notas';
import { MaterialIcon } from '../ui/MaterialIcon';

interface NotaInlineEditorProps {
  modo: 'criar' | 'editar';
  avaliacaoInicial?: string;
  valorInicial?: string;
  salvando: boolean;
  onSalvar: (dados: { avaliacao: string; valor: number }) => Promise<void>;
  onCancelar: () => void;
}

export function NotaInlineEditor({
  modo,
  avaliacaoInicial = '',
  valorInicial = '',
  salvando,
  onSalvar,
  onCancelar,
}: NotaInlineEditorProps) {
  const [avaliacao, setAvaliacao] = useState(avaliacaoInicial);
  const [valorTexto, setValorTexto] = useState(valorInicial);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    const avaliacaoLimpa = avaliacao.trim();
    const erroDesc = validarDescricaoAvaliacao(avaliacaoLimpa);
    if (erroDesc) {
      setErro(erroDesc);
      return;
    }

    const valorNumero = normalizarValorNota(valorTexto);
    const erroIntervalo = validarValorNota(valorNumero);
    if (erroIntervalo) {
      setErro(erroIntervalo);
      return;
    }

    await onSalvar({
      avaliacao: avaliacaoLimpa,
      valor: Number(valorNumero.toFixed(2)),
    });
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancelar();
    }
  }

  return (
    <form
      className="nota-inline-form"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
    >
      <div className="nota-inline-inputs">
        <input
          type="text"
          className="nota-inline-avaliacao"
          aria-label="Descrição da avaliação"
          placeholder="Avaliação (ex.: AV2)"
          value={avaliacao}
          onChange={(e) => {
            setAvaliacao(e.target.value);
            if (erro) setErro(null);
          }}
          disabled={salvando}
          autoFocus={modo === 'criar'}
          maxLength={60}
        />

        <input
          type="text"
          inputMode="decimal"
          className={erro ? 'nota-inline-valor mono-value input-error' : 'nota-inline-valor mono-value'}
          aria-label="Valor da nota entre 0,0 e 10,0"
          placeholder="0,0"
          value={valorTexto}
          onChange={(e) => {
            setValorTexto(sanitizarEntradaNota(e.target.value, valorTexto));
            if (erro) setErro(null);
          }}
          maxLength={5}
          disabled={salvando}
          autoFocus={modo === 'editar'}
        />

        <button
          type="submit"
          className="nota-inline-btn nota-inline-btn-save"
          disabled={salvando}
          title={modo === 'editar' ? 'Salvar alteração (PUT /notas/:id)' : 'Lançar nota (POST /notas)'}
          aria-label="Salvar nota"
        >
          <MaterialIcon name="check" className="nota-inline-icon" />
        </button>

        <button
          type="button"
          className="nota-inline-btn nota-inline-btn-cancel"
          onClick={onCancelar}
          disabled={salvando}
          title="Cancelar"
          aria-label="Cancelar edição"
        >
          <MaterialIcon name="close" className="nota-inline-icon" />
        </button>
      </div>

      {erro && <span className="field-error-text">{erro}</span>}
    </form>
  );
}
