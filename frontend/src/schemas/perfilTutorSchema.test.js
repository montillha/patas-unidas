import { describe, expect, test } from 'vitest';
import { perfilTutorSchema } from './perfilTutorSchema';

const valido = {
  nome: 'Ana Souza',
  telefone: '',
  cidade: 'Recife',
  estado: 'PE',
  tipo_moradia: 'apartamento',
  tem_quintal: 'nao',
  tem_outros_animais: '',
  renda_suficiente: 'sim',
  horas_em_casa: '8',
  sobre: 'Trabalho em casa.',
  especies: ['gato'],
  portes: [],
  idade_min: '0',
  idade_max: '5',
  raca: '',
};

function mensagemDoCampo(dados, campo) {
  const resultado = perfilTutorSchema.safeParse(dados);
  if (resultado.success) return null;
  return resultado.error.issues.find((issue) => issue.path[0] === campo)?.message ?? null;
}

describe('perfilTutorSchema', () => {
  test('aceita um perfil válido', () => {
    expect(perfilTutorSchema.safeParse(valido).success).toBe(true);
  });

  test('descrição e preferências podem ficar vazias', () => {
    const vazio = {
      ...valido,
      tipo_moradia: '',
      tem_quintal: '',
      renda_suficiente: '',
      horas_em_casa: '',
      sobre: '',
      especies: [],
      idade_min: '',
      idade_max: '',
    };
    expect(perfilTutorSchema.safeParse(vazio).success).toBe(true);
  });

  test('nome curto e estado inválido', () => {
    expect(mensagemDoCampo({ ...valido, nome: 'Al' }, 'nome')).toBe('Nome deve ter ao menos 3 caracteres.');
    expect(mensagemDoCampo({ ...valido, estado: 'PER' }, 'estado')).toBe(
      'Estado deve ser a sigla com 2 letras.'
    );
  });

  test('tipo de moradia desconhecido', () => {
    expect(mensagemDoCampo({ ...valido, tipo_moradia: 'castelo' }, 'tipo_moradia')).toBe(
      'Selecione o tipo de moradia.'
    );
  });

  test('horas em casa fora da faixa ou não inteiras', () => {
    expect(mensagemDoCampo({ ...valido, horas_em_casa: '25' }, 'horas_em_casa')).toBe(
      'Horas em casa deve ser no máximo 24.'
    );
    expect(mensagemDoCampo({ ...valido, horas_em_casa: '1.5' }, 'horas_em_casa')).toBe(
      'Horas em casa deve ser um número inteiro.'
    );
  });

  test('espécie ou porte desconhecidos', () => {
    expect(perfilTutorSchema.safeParse({ ...valido, especies: ['coelho'] }).success).toBe(false);
    expect(perfilTutorSchema.safeParse({ ...valido, portes: ['gigante'] }).success).toBe(false);
  });

  test('idade acima de 40', () => {
    expect(mensagemDoCampo({ ...valido, idade_max: '41' }, 'idade_max')).toBe(
      'Idade máxima deve ser no máximo 40.'
    );
  });

  test('idade mínima maior que a máxima', () => {
    expect(mensagemDoCampo({ ...valido, idade_min: '6', idade_max: '5' }, 'idade_max')).toBe(
      'Idade máxima não pode ser menor que a mínima.'
    );
  });

  test('idade mínima 0 com máxima 0 é válida', () => {
    expect(perfilTutorSchema.safeParse({ ...valido, idade_min: '0', idade_max: '0' }).success).toBe(true);
  });

  test('texto livre longo demais', () => {
    expect(mensagemDoCampo({ ...valido, sobre: 'x'.repeat(1001) }, 'sobre')).toBe(
      'O texto deve ter no máximo 1000 caracteres.'
    );
  });
});
