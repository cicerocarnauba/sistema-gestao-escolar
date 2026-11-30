import { DomainError } from '../errors/DomainError';

export type SituacaoAcademica = 'APROVADO' | 'REPROVADO' | 'EM_ANDAMENTO';

export interface BoletimResumo {
  media: number | null;
  situacao: SituacaoAcademica;
}

export interface NotaProps {
  id: string;
  alunoId: string;
  turmaId: string;
  avaliacao: string;
  valor: number;
}

export class Nota {
  public readonly id: string;
  public readonly alunoId: string;
  public readonly turmaId: string;
  private _avaliacao: string;
  private _valor: number;

  constructor(props: NotaProps) {
    Nota.validarValor(props.valor);
    this.id = props.id;
    this.alunoId = props.alunoId;
    this.turmaId = props.turmaId;
    this._avaliacao = Nota.validarAvaliacao(props.avaliacao);
    this._valor = props.valor;
  }

  public get avaliacao(): string {
    return this._avaliacao;
  }

  public get valor(): number {
    return this._valor;
  }

  public atualizarValor(novoValor: number): void {
    Nota.validarValor(novoValor);
    this._valor = novoValor;
  }

  public atualizar(avaliacao: string, novoValor: number): void {
    const descricao = Nota.validarAvaliacao(avaliacao);
    this.atualizarValor(novoValor);
    this._avaliacao = descricao;
  }

  private static validarAvaliacao(avaliacao: string): string {
    const descricao = avaliacao.trim();
    if (!descricao) {
      throw new DomainError('A descrição da avaliação é obrigatória.');
    }
    return descricao;
  }

  /**
   * [RN01] Intervalo Válido de Notas: deve estar entre 0,0 e 10,0.
   */
  public static validarValor(valor: number): void {
    if (!Number.isFinite(valor) || valor < 0 || valor > 10) {
      throw new DomainError('A nota deve estar entre 0,0 e 10,0 (RN01).', 'VALIDATION_ERROR');
    }
  }

  /**
   * [RN05] Cálculo de Situação no Boletim:
   * - Sem notas lançadas -> EM_ANDAMENTO
   * - Média >= 7,0 -> APROVADO
   * - Média < 7,0 -> REPROVADO
   */
  public static calcularBoletim(valores: readonly number[]): BoletimResumo {
    if (valores.length === 0) {
      return { media: null, situacao: 'EM_ANDAMENTO' };
    }
    const parcelas = valores.map((valor) => {
      const [mantissa, expoente = '0'] = String(valor).split('e');
      const [inteiro, fracao = ''] = mantissa.split('.');
      return { unidades: BigInt(inteiro + fracao), casas: fracao.length - Number(expoente) };
    });
    const casas = parcelas.reduce((maximo, parcela) => Math.max(maximo, parcela.casas), 0);
    // Compare a soma em unidades inteiras para decidir a RN05 antes da conversão para number.
    const soma = parcelas.reduce(
      (total, parcela) => total + parcela.unidades * 10n ** BigInt(casas - parcela.casas),
      0n,
    );
    const aprovado = soma >= BigInt(7 * valores.length) * 10n ** BigInt(casas);
    const media = Number(`${soma}e-${casas}`) / valores.length;
    return {
      // Se a média cair entre 7 e o número representável imediatamente anterior,
      // conserve o lado do corte que a soma exata determinou.
      media: aprovado ? Math.max(media, 7) : Math.min(media, 6.999999999999999),
      situacao: aprovado ? 'APROVADO' : 'REPROVADO',
    };
  }
}
