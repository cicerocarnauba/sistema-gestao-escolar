import { AlunoMatriculado, TurmaProfessor } from '../../types';

// Mock básico temporário enquanto matrículas (RF05) e notas (RF08) aguardam backend.
export function criarAlunosMock(): AlunoMatriculado[] {
  return [
    {
      id: 'aluno-mock-1',
      nome: 'Ana Beatriz Silva',
      email: 'ana.silva@escola.edu.br',
      matricula: '2026001',
      ativa: true,
    },
    {
      id: 'aluno-mock-2',
      nome: 'Carlos Eduardo Moura',
      email: 'carlos.moura@escola.edu.br',
      matricula: '2026002',
      ativa: true,
    },
    {
      id: 'aluno-mock-3',
      nome: 'Mariana Costa Lima',
      email: 'mariana.lima@escola.edu.br',
      matricula: '2026003',
      ativa: true,
    },
  ];
}

export function criarTurmasMock(
  professorId: string,
  professorNome: string,
): TurmaProfessor[] {
  return [
    {
      id: 'turma-mock-es2026',
      codigo: 'ES2026-1',
      disciplina: 'Arquitetura de Software',
      periodoLetivo: '2026.2',
      professorId,
      professorNome,
      alunos: criarAlunosMock(),
      notas: [
        {
          id: 'nota-mock-1',
          turmaId: 'turma-mock-es2026',
          alunoId: 'aluno-mock-1',
          avaliacao: 'AV1',
          valor: 8.5,
        },
      ],
    },
  ];
}
