import { describe, expect, test } from 'vitest';
import { FILTROS_VAZIOS, filtrosParaParams, filtrosPetSchema } from './filtrosPetSchema';

function mensagemDoCampo(dados, campo) {
  const resultado = filtrosPetSchema.safeParse(dados);
  if (resultado.success) return null;
  return resultado.error.issues.find((issue) => issue.path[0] === campo)?.message ?? null;
}

describe('filtrosPetSchema', () => {
  test('aceita filtros vazios e preenchidos', () => {
    expect(filtrosPetSchema.safeParse(FILTROS_VAZIOS).success).toBe(true);
    expect(
      filtrosPetSchema.safeParse({
        estado: 'PE',
        cidade: 'Recife',
        especie: 'gato',
        porte: 'medio',
        idade_min: '0',
        idade_max: '3',
      }).success
    ).toBe(true);
  });

  test('espécie e porte desconhecidos', () => {
    expect(filtrosPetSchema.safeParse({ ...FILTROS_VAZIOS, especie: 'coelho' }).success).toBe(false);
    expect(filtrosPetSchema.safeParse({ ...FILTROS_VAZIOS, porte: 'gigante' }).success).toBe(false);
  });

  test('idade não inteira ou acima do limite', () => {
    expect(mensagemDoCampo({ ...FILTROS_VAZIOS, idade_min: '1.5' }, 'idade_min')).toBe(
      'Idade mínima deve ser um número inteiro.'
    );
    expect(mensagemDoCampo({ ...FILTROS_VAZIOS, idade_max: '41' }, 'idade_max')).toBe(
      'Idade máxima deve ser no máximo 40.'
    );
  });

  test('idade mínima maior que a máxima', () => {
    expect(mensagemDoCampo({ ...FILTROS_VAZIOS, idade_min: '6', idade_max: '2' }, 'idade_max')).toBe(
      'Idade máxima não pode ser menor que a mínima.'
    );
  });
});

describe('filtrosParaParams', () => {
  test('remove campos vazios e apara espaços', () => {
    expect(filtrosParaParams({ ...FILTROS_VAZIOS, cidade: '  Recife ', idade_min: '0' })).toEqual({
      cidade: 'Recife',
      idade_min: '0',
    });
    expect(filtrosParaParams(FILTROS_VAZIOS)).toEqual({});
  });
});
