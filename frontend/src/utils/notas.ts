import { Nota, ResumoBoletimAluno } from '../types';

/**
 * Impede a digitação de caracteres inválidos ou valores acima de 10,0.
 * Aceita apenas números de 0 a 10 com até 2 casas decimais (vírgula ou ponto).
 */
export function sanitizarEntradaNota(novoTexto: string, valorAtual: string): string {
  const limpo = novoTexto.replace(/[^0-9.,]/g, '');
  if (limpo === '') return '';
  if (!/^\d{0,2}([.,]\d{0,2})?$/.test(limpo)) {
    return valorAtual;
  }

  const numerico = Number(limpo.replace(',', '.'));
  if (!Number.isNaN(numerico) && numerico > 10) {
    return valorAtual;
  }

  return limpo;
}

/** Valida que a descrição da avaliação contém letras (ex.: AV1, Trabalho). */
export function validarDescricaoAvaliacao(texto: string): string | null {
  const limpo = texto.trim();
  if (!limpo) {
    return 'Informe o nome da avaliação.';
  }
  if (!/\p{L}/u.test(limpo)) {
    return 'Use uma descrição com letras (ex.: AV1, Trabalho).';
  }
  return null;
}

/** Converte texto digitado (aceita vírgula ou ponto) em número. */
export function normalizarValorNota(texto: string): number {
  const limpo = texto.trim().replace(',', '.');
  if (!limpo) return Number.NaN;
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

/** Formata no padrão pt-BR (ex.: 8,5). */
export function formatarNota(valor: number, casasDecimais = 1): string {
  return valor.toFixed(casasDecimais).replace('.', ',');
}

/** Média e situação: >= 7,0 aprovado; < 7,0 reprovado; sem notas em andamento. */
export function calcularResumoBoletim(notas: Nota[]): ResumoBoletimAluno {
  if (notas.length === 0) {
    return { media: null, situacao: 'EM_ANDAMENTO' };
  }
  const soma = notas.reduce((acc, item) => acc + item.valor, 0);
  const media = Number((soma / notas.length).toFixed(2));
  return { media, situacao: media >= 7.0 ? 'APROVADO' : 'REPROVADO' };
}
