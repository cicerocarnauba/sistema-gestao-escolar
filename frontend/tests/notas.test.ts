import assert from 'node:assert/strict';
import test from 'node:test';
import { Nota } from '../src/types';
import {
  calcularResumoBoletim,
  formatarMedia,
  formatarNota,
  normalizarValorNota,
  validarDescricaoAvaliacao,
  validarValorNota,
} from '../src/utils/notas';

test('RN01 valida o valor digitado sem retirar o sinal ou arredondar a nota', () => {
  assert.equal(normalizarValorNota('-1'), -1);
  assert.ok(validarValorNota(normalizarValorNota('-1')));
  assert.ok(validarValorNota(normalizarValorNota('10,001')));
  assert.ok(Number.isNaN(normalizarValorNota('nota 7')));
  assert.equal(normalizarValorNota('6,999'), 6.999);
  assert.equal(validarValorNota(normalizarValorNota('6,999')), null);
  assert.equal(validarDescricaoAvaliacao('1'), null);
  assert.ok(validarDescricaoAvaliacao(' '));
});

test('RN05 aplica o corte de 7,0 antes de formatar a média', () => {
  const notas: Nota[] = [6.99, 7].map((valor, index) => ({
    id: String(index),
    alunoId: 'aluno',
    turmaId: 'turma',
    avaliacao: `AP${index + 1}`,
    valor,
  }));
  const resumo = calcularResumoBoletim(notas);
  assert.deepEqual(resumo, { media: 6.995, situacao: 'REPROVADO' });
  assert.equal(formatarMedia(6.995), '6,995');
  assert.deepEqual(calcularResumoBoletim(notas.slice(1)), { media: 7, situacao: 'APROVADO' });
  assert.deepEqual(calcularResumoBoletim([]), { media: null, situacao: 'EM_ANDAMENTO' });
});

test('RN05 aprova uma média decimal exatamente igual a 7,0', () => {
  const notas: Nota[] = [6.1, 9.95, 4.95].map((valor, index) => ({
    id: String(index),
    alunoId: 'aluno',
    turmaId: 'turma',
    avaliacao: `AP${index + 1}`,
    valor,
  }));
  assert.deepEqual(calcularResumoBoletim(notas), { media: 7, situacao: 'APROVADO' });
});

test('RN05 exibe como reprovada uma média imediatamente abaixo de 7,0', () => {
  const notas: Nota[] = [6.999999999999999, 7].map((valor, index) => ({
    id: String(index),
    alunoId: 'aluno',
    turmaId: 'turma',
    avaliacao: `AP${index + 1}`,
    valor,
  }));
  const resumo = calcularResumoBoletim(notas);
  assert.deepEqual(resumo, { media: 6.999999999999999, situacao: 'REPROVADO' });
  assert.equal(formatarMedia(6.999999999999999), '6,999999999999999');
  assert.equal(normalizarValorNota(formatarNota(notas[0].valor, 2)), notas[0].valor);
});
