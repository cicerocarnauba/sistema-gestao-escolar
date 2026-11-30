import { Nota, SituacaoAcademica } from './Nota';

export class Boletim {
  private constructor(
    public readonly turmaId: string,
    public readonly notas: readonly number[],
    public readonly media: number | null,
    public readonly situacao: SituacaoAcademica,
  ) {}

  public static calcular(turmaId: string, notas: number[]): Boletim {
    const { media, situacao } = Nota.calcularBoletim(notas);
    return new Boletim(turmaId, [...notas], media, situacao);
  }
}
