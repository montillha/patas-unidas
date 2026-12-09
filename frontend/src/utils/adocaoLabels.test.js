import { describe, expect, test } from 'vitest';
import { resumoDoTutor } from './adocaoLabels';

describe('resumoDoTutor', () => {
  test('descreve um tutor com perfil completo', () => {
    expect(
      resumoDoTutor({
        tipo_moradia: 'apartamento',
        tem_quintal: false,
        tem_outros_animais: true,
        renda_suficiente: true,
        horas_em_casa: 0,
      })
    ).toEqual([
      'Moradia: apartamento',
      'Não tem quintal',
      'Tem outros animais',
      'Tem renda para manter o animal',
      'Fica 0h por dia em casa',
    ]);
  });

  test('marca o que não foi informado', () => {
    expect(resumoDoTutor({ tipo_moradia: null, horas_em_casa: null })).toEqual([
      'Moradia: não informado',
      'Quintal: não informado',
      'Outros animais: não informado',
      'Renda: não informado',
      'Horas em casa: não informado',
    ]);
  });
});
