import { TurmaProfessor } from '../../types';

// Dados mock temporários enquanto GET /turmas (RF07) retorna 501 no backend.
export function criarTurmasMock(
  professorId: string,
  professorNome: string,
): TurmaProfessor[] {
  return [
    {
      id: 'turma-demo-es2026',
      codigo: 'ES2026-1',
      disciplina: 'Arquitetura de Software',
      periodoLetivo: '2026.2',
      professorId,
      professorNome,
      alunos: [
        {
          id: 'aluno-demo-1',
          nome: 'Ana Beatriz Silva',
          email: 'ana.silva@escola.edu.br',
          matricula: '2026001',
          ativa: true,
        },
        {
          id: 'aluno-demo-2',
          nome: 'Carlos Eduardo Moura',
          email: 'carlos.moura@escola.edu.br',
          matricula: '2026002',
          ativa: true,
        },
        {
          id: 'aluno-demo-3',
          nome: 'Mariana Costa Lima',
          email: 'mariana.lima@escola.edu.br',
          matricula: '2026003',
          ativa: true,
        },
        {
          id: 'aluno-demo-4',
          nome: 'Lucas Gabriel Rocha',
          email: 'lucas.rocha@escola.edu.br',
          matricula: '2026004',
          ativa: true,
        },
        {
          id: 'aluno-demo-inativo',
          nome: 'Rafael Nogueira Dias',
          email: 'rafael.dias@escola.edu.br',
          matricula: '2026009',
          ativa: false,
        },
      ],
      notas: [
        {
          id: 'nota-demo-1',
          turmaId: 'turma-demo-es2026',
          alunoId: 'aluno-demo-1',
          avaliacao: 'AV1',
          valor: 8.5,
        },
        {
          id: 'nota-demo-2',
          turmaId: 'turma-demo-es2026',
          alunoId: 'aluno-demo-1',
          avaliacao: 'AV2',
          valor: 9.0,
        },
        {
          id: 'nota-demo-3',
          turmaId: 'turma-demo-es2026',
          alunoId: 'aluno-demo-2',
          avaliacao: 'AV1',
          valor: 5.5,
        },
        {
          id: 'nota-demo-4',
          turmaId: 'turma-demo-es2026',
          alunoId: 'aluno-demo-2',
          avaliacao: 'AV2',
          valor: 6.0,
        },
        {
          id: 'nota-demo-5',
          turmaId: 'turma-demo-es2026',
          alunoId: 'aluno-demo-3',
          avaliacao: 'AV1',
          valor: 7.5,
        },
      ],
    },
    {
      id: 'turma-demo-po2026',
      codigo: 'PO2026-2',
      disciplina: 'Programação Orientada a Objetos',
      periodoLetivo: '2026.2',
      professorId,
      professorNome,
      alunos: [
        {
          id: 'aluno-demo-1',
          nome: 'Ana Beatriz Silva',
          email: 'ana.silva@escola.edu.br',
          matricula: '2026001',
          ativa: true,
        },
        {
          id: 'aluno-demo-5',
          nome: 'Pedro Henrique Alves',
          email: 'pedro.alves@escola.edu.br',
          matricula: '2026005',
          ativa: true,
        },
      ],
      notas: [
        {
          id: 'nota-demo-6',
          turmaId: 'turma-demo-po2026',
          alunoId: 'aluno-demo-5',
          avaliacao: 'AV1',
          valor: 8.0,
        },
      ],
    },
    {
      id: 'turma-demo-bd2026',
      codigo: 'BD2026-1',
      disciplina: 'Banco de Dados',
      periodoLetivo: '2026.2',
      professorId,
      professorNome,
      alunos: [
        {
          id: 'aluno-demo-2',
          nome: 'Carlos Eduardo Moura',
          email: 'carlos.moura@escola.edu.br',
          matricula: '2026002',
          ativa: true,
        },
        {
          id: 'aluno-demo-3',
          nome: 'Mariana Costa Lima',
          email: 'mariana.lima@escola.edu.br',
          matricula: '2026003',
          ativa: true,
        },
        {
          id: 'aluno-demo-5',
          nome: 'Pedro Henrique Alves',
          email: 'pedro.alves@escola.edu.br',
          matricula: '2026005',
          ativa: true,
        },
      ],
      notas: [],
    },
  ];
}
