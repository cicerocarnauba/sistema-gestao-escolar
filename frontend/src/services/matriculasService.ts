import { TurmaResumo, UsuarioResumo } from '../types';
import {
  MatriculaDetalhada,
  MatricularAlunoRequest,
  MatriculaOutput,
} from '../types/matricula';
import { requisicaoApi } from './api';

export function listarAlunos(): Promise<UsuarioResumo[]> {
  return requisicaoApi<UsuarioResumo[]>('/usuarios?perfil=ALUNO');
}

export function listarTurmas(): Promise<TurmaResumo[]> {
  return requisicaoApi<TurmaResumo[]>('/turmas');
}

export function listarMatriculas(): Promise<MatriculaDetalhada[]> {
  return requisicaoApi<MatriculaDetalhada[]>('/matriculas');
}

export function matricularAluno(
  payload: MatricularAlunoRequest,
): Promise<MatriculaOutput> {
  return requisicaoApi<MatriculaOutput>('/matriculas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
