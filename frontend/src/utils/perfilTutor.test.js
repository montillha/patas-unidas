import { describe, expect, test } from 'vitest';
import { formularioParaPayload, perfilParaFormulario } from './perfilTutor';

const perfilCompleto = {
  nome: 'Ana Souza',
  telefone: '8199999',
  cidade: 'Recife',
  estado: 'PE',
  tipo_moradia: 'casa',
  tem_quintal: true,
  tem_outros_animais: false,
  renda_suficiente: true,
  horas_em_casa: 6,
  sobre: 'Moro com a família.',
  preferencias: { especies: ['gato'], portes: ['pequeno', 'medio'], idade_min: 0, idade_max: 5, raca: 'SRD' },
};

describe('perfilParaFormulario', () => {
  test('converte booleanos e números para strings do formulário', () => {
    const form = perfilParaFormulario(perfilCompleto);
    expect(form.tem_quintal).toBe('sim');
    expect(form.tem_outros_animais).toBe('nao');
    expect(form.horas_em_casa).toBe('6');
    expect(form.idade_min).toBe('0');
    expect(form.idade_max).toBe('5');
    expect(form.especies).toEqual(['gato']);
  });

  test('perfil ainda não preenchido vira campos vazios', () => {
    const form = perfilParaFormulario({ nome: 'Ana', cidade: 'Recife', estado: 'PE', tipo_moradia: null });
    expect(form.tipo_moradia).toBe('');
    expect(form.tem_quintal).toBe('');
    expect(form.horas_em_casa).toBe('');
    expect(form.especies).toEqual([]);
    expect(form.idade_min).toBe('');
    expect(form.telefone).toBe('');
  });
});

describe('formularioParaPayload', () => {
  test('é o inverso de perfilParaFormulario', () => {
    const payload = formularioParaPayload(perfilParaFormulario(perfilCompleto));
    expect(payload.tem_quintal).toBe(true);
    expect(payload.tem_outros_animais).toBe(false);
    expect(payload.horas_em_casa).toBe(6);
    expect(payload.preferencias).toEqual({
      especies: ['gato'],
      portes: ['pequeno', 'medio'],
      idade_min: 0,
      idade_max: 5,
      raca: 'SRD',
    });
  });

  test('respostas e números vazios viram null (0 continua 0)', () => {
    const payload = formularioParaPayload(perfilParaFormulario({ nome: 'Ana', cidade: 'Recife', estado: 'PE' }));
    expect(payload.tipo_moradia).toBeNull();
    expect(payload.tem_quintal).toBeNull();
    expect(payload.horas_em_casa).toBeNull();
    expect(payload.preferencias.idade_min).toBeNull();
    expect(formularioParaPayload({ ...perfilParaFormulario(perfilCompleto), horas_em_casa: '0' }).horas_em_casa).toBe(0);
  });
});
