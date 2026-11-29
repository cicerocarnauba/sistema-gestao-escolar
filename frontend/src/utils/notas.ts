import { Nota, ResumoBoletimAluno } from '../types';

/*
 * Apoio de UX no frontend. A fonte de verdade das regras RN01–RN05 é o
 * núcleo do backend (entidade Nota / LancarNotaUseCase); aqui apenas
 * antecipamos a validação para dar feedback imediato ao professor.
 */

/** Converte texto digitado (aceita vírgula ou ponto) em número. */
export function normalizarValorNota(texto: string): number {
  const limpo = texto.trim().replace(',', '.');
  if (!limpo) return Number.NaN;
  return Number(limpo);
}

/** [RN01] Valida o intervalo [0,0 ; 10,0]. Retorna a mensagem de erro ou null. */
export function validarValorNota(valor: number): string | null {
  if (Number.isNaN(valor) || !Number.isFinite(valor)) {
    return 'Informe um valor numérico válido entre 0,0 e 10,0 (RN01).';
  }
  if (valor < 0 || valor > 10) {
    return 'A nota deve estar entre 0,0 e 10,0 (RN01).';
  }
  return null;
}

/** Formata no padrão pt-BR (ex.: 8,5). */
export function formatarNota(valor: number, casasDecimais = 1): string {
  return valor.toFixed(casasDecimais).replace('.', ',');
}

/** [RN05] Média e situação: >= 7,0 aprovado; < 7,0 reprovado; sem notas em andamento. */
export function calcularResumoBoletim(notas: Nota[]): ResumoBoletimAluno {
  if (notas.length === 0) {
    return { media: null, situacao: 'EM_ANDAMENTO' };
  }
  const soma = notas.reduce((acc, item) => acc + item.valor, 0);
  const media = Number((soma / notas.length).toFixed(2));
  return { media, situacao: media >= 7.0 ? 'APROVADO' : 'REPROVADO' };
}
