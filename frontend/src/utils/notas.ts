import { Nota, ResumoBoletimAluno } from '../types';

/** Exige uma descrição para a avaliação. */
export function validarDescricaoAvaliacao(texto: string): string | null {
  return texto.trim() ? null : 'Informe o nome da avaliação.';
}

/** Converte texto digitado (aceita vírgula ou ponto) em número. */
export function normalizarValorNota(texto: string): number {
  const limpo = texto.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(limpo)) return Number.NaN;
  return Number(limpo);
}

/** Valida o intervalo [0,0 ; 10,0]. */
export function validarValorNota(valor: number): string | null {
  if (Number.isNaN(valor) || !Number.isFinite(valor)) {
    return 'Informe uma nota válida.';
  }
  if (valor < 0 || valor > 10) {
    return 'A nota deve estar entre 0,0 e 10,0.';
  }
  return null;
}

/** Formata a nota sem perder a precisão que a API devolveu. */
export function formatarNota(valor: number, casasDecimais = 1): string {
  const decimal = valor.toFixed(casasDecimais);
  return (Number(decimal) === valor ? decimal : String(valor)).replace('.', ',');
}

export function formatarMedia(media: number): string {
  const casasDecimais = media < 7 && Number(media.toFixed(2)) === 7 ? 20 : 2;
  return media.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: casasDecimais,
  });
}

/** Média e situação: >= 7,0 aprovado; < 7,0 reprovado; sem notas em andamento. */
export function calcularResumoBoletim(notas: Nota[]): ResumoBoletimAluno {
  if (notas.length === 0) {
    return { media: null, situacao: 'EM_ANDAMENTO' };
  }
  const parcelas = notas.map(({ valor }) => {
    const [mantissa, expoente = '0'] = String(valor).split('e');
    const [inteiro, fracao = ''] = mantissa.split('.');
    return { unidades: BigInt(inteiro + fracao), casas: fracao.length - Number(expoente) };
  });
  const casas = parcelas.reduce((maximo, parcela) => Math.max(maximo, parcela.casas), 0);
  const soma = parcelas.reduce(
    (total, parcela) => total + parcela.unidades * 10n ** BigInt(casas - parcela.casas),
    0n,
  );
  const aprovado = soma >= BigInt(7 * notas.length) * 10n ** BigInt(casas);
  const media = Number(`${soma}e-${casas}`) / notas.length;
  return {
    media: aprovado ? Math.max(media, 7) : Math.min(media, 6.999999999999999),
    situacao: aprovado ? 'APROVADO' : 'REPROVADO',
  };
}
