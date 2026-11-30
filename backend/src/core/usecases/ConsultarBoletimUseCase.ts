import { DomainError } from '../domain/errors/DomainError';
import { validarSolicitante } from '../domain/services/AutorizacaoService';
import {
  ConsultarBoletimPort,
  ItemBoletimOutput,
  SolicitanteAutenticado,
} from '../ports/in';
import { MatriculaRepoPort, NotaRepoPort, TurmaRepoPort } from '../ports/out';
import { Nota } from '../domain/entities/Nota';
import { Boletim } from '../domain/entities/Boletim';

export class ConsultarBoletimUseCase implements ConsultarBoletimPort {
  constructor(
    private readonly matriculaRepo: MatriculaRepoPort,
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

    const matriculas = await this.matriculaRepo.listarPorAluno(autenticado.id);
    const turmasAtivasIds = matriculas
      .filter((matricula) => matricula.estaAtiva())
      .map((matricula) => matricula.turmaId);
    if (turmasAtivasIds.length === 0) return [];

    const [turmas, todasNotas] = await Promise.all([
      this.turmaRepo.listarPorIds(turmasAtivasIds),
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
      const boletim = Boletim.calcular(turma.id, notas.map((nota) => nota.valor));

      return {
        turmaId: boletim.turmaId,
        codigoTurma: turma.codigo,
        disciplina: turma.disciplina,
        periodoLetivo: turma.periodoLetivo,
        notas: notas.map((n) => ({
          id: n.id,
          avaliacao: n.avaliacao,
          valor: n.valor,
        })),
        media: boletim.media,
        situacao: boletim.situacao,
      };
    });
  }
}
