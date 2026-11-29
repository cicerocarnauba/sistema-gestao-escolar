import { ApiError, requisicaoApi } from './api';
import {
  clonarMatriculasIniciais,
  TURMAS_MOCK,
  USUARIOS_MOCK,
} from '../mocks/academicoMock';
import {
  AlunoResumo,
  Matricula,
  MatricularAlunoRequest,
  TurmaResumo,
} from '../types/matricula';

const USE_MOCK = true;
const STORAGE_KEY = 'sge_matriculas';
const LATENCIA_MOCK_MS = 300;

let matriculasEmMemoria: Matricula[] | null = null;

function aguardarLatencia(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, LATENCIA_MOCK_MS));
}

function ehMatricula(valor: unknown): valor is Matricula {
  if (!valor || typeof valor !== 'object') {
    return false;
  }

  const registro = valor as Record<string, unknown>;
  return (
    typeof registro.id === 'string' &&
    typeof registro.alunoId === 'string' &&
    typeof registro.alunoNome === 'string' &&
    typeof registro.alunoMatricula === 'string' &&
    typeof registro.turmaId === 'string' &&
    typeof registro.turmaCodigo === 'string' &&
    typeof registro.turmaDisciplina === 'string' &&
    typeof registro.periodoLetivo === 'string' &&
    typeof registro.professorNome === 'string' &&
    (registro.status === 'ATIVA' || registro.status === 'CANCELADA') &&
    typeof registro.criadoEm === 'string'
  );
}

function obterMatriculasMock(): Matricula[] {
  if (matriculasEmMemoria) {
    return matriculasEmMemoria;
  }

  let serializado: string | null;
  try {
    serializado = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    matriculasEmMemoria = clonarMatriculasIniciais();
    return matriculasEmMemoria;
  }

  if (serializado === null) {
    matriculasEmMemoria = clonarMatriculasIniciais();
    return matriculasEmMemoria;
  }

  let dados: unknown;
  try {
    dados = JSON.parse(serializado);
  } catch {
    throw new Error('Os dados locais das matrículas estão inválidos.');
  }

  if (!Array.isArray(dados) || !dados.every(ehMatricula)) {
    throw new Error('Os dados locais das matrículas estão em formato inválido.');
  }

  matriculasEmMemoria = dados;
  return matriculasEmMemoria;
}

function salvarMatriculasMock(matriculas: Matricula[]): void {
  matriculasEmMemoria = matriculas;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(matriculas));
  } catch {
    // O estado em memória mantém a operação funcional quando o armazenamento não está disponível.
  }
}

export async function listarAlunosDisponiveis(): Promise<AlunoResumo[]> {
  if (USE_MOCK) {
    await aguardarLatencia();
    return USUARIOS_MOCK.filter(
      (usuario): usuario is typeof usuario & { perfil: 'ALUNO' } =>
        usuario.perfil === 'ALUNO' && usuario.ativo,
    ).map(({ id, nome, email, matricula, perfil, ativo }) => ({
      id,
      nome,
      email,
      matricula,
      perfil,
      ativo,
    }));
  }

  const usuarios = await requisicaoApi<AlunoResumo[]>('/usuarios?perfil=ALUNO');
  return usuarios.filter((aluno) => aluno.perfil === 'ALUNO' && aluno.ativo);
}

export async function listarTurmasAtivas(): Promise<TurmaResumo[]> {
  if (USE_MOCK) {
    await aguardarLatencia();
    return TURMAS_MOCK.filter((turma) => turma.status === 'ATIVA').map((turma) => ({
      ...turma,
    }));
  }

  const turmas = await requisicaoApi<TurmaResumo[]>('/turmas');
  return turmas.filter((turma) => turma.status === 'ATIVA');
}

export async function listarMatriculas(): Promise<Matricula[]> {
  if (USE_MOCK) {
    await aguardarLatencia();
    return obterMatriculasMock().map((matricula) => ({ ...matricula }));
  }

  return requisicaoApi<Matricula[]>('/matriculas');
}

export async function matricularAluno(
  payload: MatricularAlunoRequest,
): Promise<Matricula> {
  if (!USE_MOCK) {
    return requisicaoApi<Matricula>('/matriculas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  await aguardarLatencia();

  const alunoId = payload.alunoId?.trim();
  const turmaId = payload.turmaId?.trim();
  if (!alunoId || !turmaId) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Selecione um aluno e uma turma ativa para efetivar a matrícula.',
    );
  }

  const usuario = USUARIOS_MOCK.find((item) => item.id === alunoId);
  if (!usuario || usuario.perfil !== 'ALUNO' || !usuario.ativo) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Aluno não encontrado ou não possui perfil discente válido.',
    );
  }

  const turma = TURMAS_MOCK.find((item) => item.id === turmaId);
  if (!turma || turma.status !== 'ATIVA') {
    throw new ApiError(
      422,
      'VALIDATION_ERROR',
      'Não é possível realizar matrícula em uma turma encerrada ou inativa.',
    );
  }

  const matriculas = obterMatriculasMock();
  const duplicada = matriculas.some(
    (matricula) =>
      matricula.status === 'ATIVA' &&
      matricula.alunoId === alunoId &&
      (matricula.turmaId === turmaId ||
        (matricula.turmaCodigo === turma.codigo &&
          matricula.periodoLetivo === turma.periodoLetivo)),
  );

  if (duplicada) {
    throw new ApiError(
      409,
      'CONFLICT',
      'Violação da RN03: O aluno já possui matrícula ativa nesta turma para o período letivo selecionado.',
    );
  }

  const matricula: Matricula = {
    id: `matricula-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    alunoId: usuario.id,
    alunoNome: usuario.nome,
    alunoMatricula: usuario.matricula,
    turmaId: turma.id,
    turmaCodigo: turma.codigo,
    turmaDisciplina: turma.disciplina,
    periodoLetivo: turma.periodoLetivo,
    professorNome: turma.professorNome,
    status: 'ATIVA',
    criadoEm: new Date().toISOString(),
  };

  salvarMatriculasMock([matricula, ...matriculas]);
  return { ...matricula };
}
