import { z } from 'zod';
import { ESPECIES, PORTES } from '../utils/petLabels';

const IDADE_MAX = 40;

function idadeOpcional(rotulo) {
  return z
    .string()
    .trim()
    .regex(/^\d*$/, `${rotulo} deve ser um número inteiro.`)
    .refine((valor) => valor === '' || Number(valor) <= IDADE_MAX, `${rotulo} deve ser no máximo ${IDADE_MAX}.`);
}

// Filtros da tela de pets (4.1). Só formato: quem filtra de verdade é o GET /api/pets.
export const filtrosPetSchema = z
  .object({
    estado: z.string(),
    cidade: z.string().trim().max(100, 'Cidade deve ter no máximo 100 caracteres.'),
    especie: z.enum(['', ...ESPECIES.map((e) => e.valor)]),
    porte: z.enum(['', ...PORTES.map((p) => p.valor)]),
    idade_min: idadeOpcional('Idade mínima'),
    idade_max: idadeOpcional('Idade máxima'),
  })
  .superRefine((dados, ctx) => {
    if (dados.idade_min && dados.idade_max && Number(dados.idade_min) > Number(dados.idade_max)) {
      ctx.addIssue({
        code: 'custom',
        path: ['idade_max'],
        message: 'Idade máxima não pode ser menor que a mínima.',
      });
    }
  });

export const FILTROS_VAZIOS = {
  estado: '',
  cidade: '',
  especie: '',
  porte: '',
  idade_min: '',
  idade_max: '',
};

// Valores do formulário -> query string do GET /api/pets (campos vazios não vão).
export function filtrosParaParams(filtros) {
  return Object.fromEntries(
    Object.entries(filtros)
      .map(([chave, valor]) => [chave, typeof valor === 'string' ? valor.trim() : valor])
      .filter(([, valor]) => valor !== '' && valor !== undefined && valor !== null)
  );
}
