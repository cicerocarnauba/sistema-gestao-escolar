import { Matricula } from '../types/matricula';

interface UsuarioMock {
  id: string;
  nome: string;
  email: string;
  matricula: string;
  perfil: 'ADMIN' | 'PROFESSOR' | 'ALUNO';
  ativo: boolean;
}

export const USUARIOS_MOCK: readonly UsuarioMock[] = [
  {
    id: 'admin-001',
    nome: 'Administradora SGE',
    email: 'admin@email.com',
    matricula: 'ADM001',
    perfil: 'ADMIN',
    ativo: true,
  },
  {
    id: 'professor-001',
    nome: 'Prof. Carlos Mendes',
    email: 'professor@escola.edu.br',
    matricula: 'PROF001',
    perfil: 'PROFESSOR',
    ativo: true,
  },
  {
    id: 'professor-002',
    nome: 'Mariana Costa',
    email: 'mariana.costa@escola.edu.br',
    matricula: 'PROF002',
    perfil: 'PROFESSOR',
    ativo: true,
  },
  {
    id: 'aluno-001',
    nome: 'Ana Beatriz Silva',
    email: 'aluno@escola.edu.br',
    matricula: '2026001',
    perfil: 'ALUNO',
    ativo: true,
  },
  {
    id: 'aluno-002',
    nome: 'Ana Beatriz Almeida',
    email: 'ana.almeida@escola.edu.br',
    matricula: '2026002',
    perfil: 'ALUNO',
    ativo: true,
  },
  {
    id: 'aluno-003',
    nome: 'Bruno Henrique Costa',
    email: 'bruno.costa@escola.edu.br',
    matricula: '2026003',
    perfil: 'ALUNO',
    ativo: true,
  },
  {
    id: 'aluno-004',
    nome: 'Camila Rodrigues Lima',
    email: 'camila.lima@escola.edu.br',
    matricula: '2026004',
    perfil: 'ALUNO',
    ativo: true,
  },
  {
    id: 'aluno-005',
    nome: 'Daniel Oliveira Santos',
    email: 'daniel.santos@escola.edu.br',
    matricula: '2026005',
    perfil: 'ALUNO',
    ativo: true,
  },
  {
    id: 'aluno-006',
    nome: 'Eduarda Martins Rocha',
    email: 'eduarda.rocha@escola.edu.br',
    matricula: '2026006',
    perfil: 'ALUNO',
    ativo: true,
  },
];

export const TURMAS_MOCK = [
  {
    id: 'turma-001',
    codigo: 'ARQ2026-T01',
    disciplina: 'Arquitetura de Software',
    periodoLetivo: '2026.2',
    professorId: 'professor-001',
    professorNome: 'Prof. Carlos Mendes',
    status: 'ATIVA',
  },
  {
    id: 'turma-002',
    codigo: 'ENG2026-T01',
    disciplina: 'Engenharia de Requisitos',
    periodoLetivo: '2026.2',
    professorId: 'professor-002',
    professorNome: 'Mariana Costa',
    status: 'ATIVA',
  },
  {
    id: 'turma-003',
    codigo: 'BD2026-T02',
    disciplina: 'Banco de Dados',
    periodoLetivo: '2026.2',
    professorId: 'professor-001',
    professorNome: 'Prof. Carlos Mendes',
    status: 'ATIVA',
  },
  {
    id: 'turma-004',
    codigo: 'WEB2026-T01',
    disciplina: 'Desenvolvimento Web',
    periodoLetivo: '2026.2',
    professorId: 'professor-002',
    professorNome: 'Mariana Costa',
    status: 'ATIVA',
  },
  {
    id: 'turma-005',
    codigo: 'LOG2026-T01',
    disciplina: 'Lógica de Programação',
    periodoLetivo: '2026.1',
    professorId: 'professor-001',
    professorNome: 'Prof. Carlos Mendes',
    status: 'ENCERRADA',
  },
] as const;

export const MATRICULAS_INICIAIS_MOCK: readonly Matricula[] = [
  {
    id: 'matricula-001',
    alunoId: 'aluno-001',
    alunoNome: 'Ana Beatriz Silva',
    alunoMatricula: '2026001',
    turmaId: 'turma-001',
    turmaCodigo: 'ARQ2026-T01',
    turmaDisciplina: 'Arquitetura de Software',
    periodoLetivo: '2026.2',
    professorNome: 'Prof. Carlos Mendes',
    status: 'ATIVA',
    criadoEm: '2026-08-10T12:00:00.000Z',
  },
  {
    id: 'matricula-002',
    alunoId: 'aluno-002',
    alunoNome: 'Ana Beatriz Almeida',
    alunoMatricula: '2026002',
    turmaId: 'turma-002',
    turmaCodigo: 'ENG2026-T01',
    turmaDisciplina: 'Engenharia de Requisitos',
    periodoLetivo: '2026.2',
    professorNome: 'Mariana Costa',
    status: 'ATIVA',
    criadoEm: '2026-08-11T12:00:00.000Z',
  },
];

export function clonarMatriculasIniciais(): Matricula[] {
  return MATRICULAS_INICIAIS_MOCK.map((matricula) => ({ ...matricula }));
}
