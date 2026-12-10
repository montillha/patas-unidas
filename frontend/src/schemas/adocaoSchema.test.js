import { describe, expect, test } from 'vitest';
import { adocaoSchema } from './adocaoSchema';

describe('adocaoSchema', () => {
  test('mensagem é opcional', () => {
    expect(adocaoSchema.safeParse({}).success).toBe(true);
    expect(adocaoSchema.safeParse({ mensagem: '' }).success).toBe(true);
  });

  test('aceita mensagem até 500 caracteres (sem contar espaços nas pontas)', () => {
    expect(adocaoSchema.safeParse({ mensagem: `  ${'x'.repeat(500)}  ` }).success).toBe(true);
  });

  test('rejeita mensagem longa demais', () => {
    const resultado = adocaoSchema.safeParse({ mensagem: 'x'.repeat(501) });
    expect(resultado.success).toBe(false);
    expect(resultado.error.issues[0].message).toBe('A mensagem deve ter no máximo 500 caracteres.');
  });
});
