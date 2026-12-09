import { describe, expect, test } from 'vitest';
import { ongEdicaoSchema } from './ongSchema';

const valido = {
  nome: 'Patas do Bem',
  telefone: '',
  endereco: 'Rua A, 10',
  cidade: 'Recife',
  estado: 'PE',
  descricao: '',
  recusa_apartamento: true,
  exige_quintal: false,
  recusa_outros_animais: false,
  exige_renda_suficiente: true,
  horas_minimas_em_casa: '6',
};

function mensagemDoCampo(dados, campo) {
  const resultado = ongEdicaoSchema.safeParse(dados);
  if (resultado.success) return null;
  return resultado.error.issues.find((issue) => issue.path[0] === campo)?.message ?? null;
}

describe('ongEdicaoSchema (perfil + requisitos)', () => {
  test('aceita perfil com requisitos e sem e-mail/senha', () => {
    expect(ongEdicaoSchema.safeParse(valido).success).toBe(true);
  });

  test('horas mínimas podem ficar vazias', () => {
    expect(ongEdicaoSchema.safeParse({ ...valido, horas_minimas_em_casa: '' }).success).toBe(true);
  });

  test('horas mínimas fora da faixa ou não inteiras', () => {
    expect(mensagemDoCampo({ ...valido, horas_minimas_em_casa: '25' }, 'horas_minimas_em_casa')).toBe(
      'Horas mínimas deve ser no máximo 24.'
    );
    expect(mensagemDoCampo({ ...valido, horas_minimas_em_casa: '2.5' }, 'horas_minimas_em_casa')).toBe(
      'Horas mínimas deve ser um número inteiro.'
    );
  });

  test('requisitos precisam ser booleanos', () => {
    expect(ongEdicaoSchema.safeParse({ ...valido, exige_quintal: 'sim' }).success).toBe(false);
  });
});
