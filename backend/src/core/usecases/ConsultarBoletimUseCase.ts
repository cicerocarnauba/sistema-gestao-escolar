import { ItemBoletimOutput, ConsultarBoletimPort } from '../ports/in';
import { NotaRepoPort, TurmaRepoPort } from '../ports/out';
import { Nota } from '../domain/entities/Nota';

export class ConsultarBoletimUseCase implements ConsultarBoletimPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly notaRepo: NotaRepoPort,
  ) { }

  async executar(alunoId: string): Promise<ItemBoletimOutput[]> {
    const turmas = await this.turmaRepo.listarPorAlunoMatriculado(alunoId);

    const itensBoletim: ItemBoletimOutput[] = [];

    for (const turma of turmas) {
      const notas = await this.notaRepo.listarPorAlunoETurma(alunoId, turma.id);
      const valores = notas.map((n) => n.valor);
      const { media, situacao } = Nota.calcularBoletim(valores);

      itensBoletim.push({
        turmaId: turma.id,
        codigoTurma: turma.codigo,
        disciplina: turma.disciplina,
        periodoLetivo: turma.periodoLetivo,
        notas: notas.map((n) => ({
          id: n.id,
          avaliacao: n.avaliacao,
          valor: n.valor,
        })),
        media,
        situacao,
      });
    }

    return itensBoletim;
  }
}
