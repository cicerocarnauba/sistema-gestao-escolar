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

    const [turmas, todasNotas] = await Promise.all([
      this.turmaRepo.listarPorAlunoMatriculado(autenticado.id),
      this.notaRepo.listarPorAluno(autenticado.id),
    ]);

    const notasPorTurma = new Map<string, Nota[]>();
    for (const nota of todasNotas) {
      const lista = notasPorTurma.get(nota.turmaId) ?? [];
      lista.push(nota);
      notasPorTurma.set(nota.turmaId, lista);
    }

    return turmas.map((turma) => {
      const notas = notasPorTurma.get(turma.id) ?? [];
      const valores = notas.map((n) => n.valor);
      const { media, situacao } = Nota.calcularBoletim(valores);

      return {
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
      };
    });
  }
}
