import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  ConsultarBoletimPort,
  ItemBoletimOutput,
  SolicitanteAutenticado,
} from '../ports/in';
import { NotaRepoPort, TurmaRepoPort } from '../ports/out';
import { Nota } from '../domain/entities/Nota';

export class ConsultarBoletimUseCase implements ConsultarBoletimPort {
  constructor(
    private readonly turmaRepo: TurmaRepoPort,
    private readonly notaRepo: NotaRepoPort,
  ) {}

  async executar(
    alunoId: string,
    solicitante: SolicitanteAutenticado,
  ): Promise<ItemBoletimOutput[]> {
    const autenticado = validarSolicitante(solicitante, ['ALUNO']);
    const alunoIdLimpo = typeof alunoId === 'string' ? alunoId.trim() : '';
    if (!alunoIdLimpo || alunoIdLimpo !== autenticado.id) {
      throw new DomainError('Acesso negado ao boletim de outro aluno (RF02).', 'FORBIDDEN');
    }

    const turmas = await this.turmaRepo.listarPorAlunoMatriculado(autenticado.id);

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
