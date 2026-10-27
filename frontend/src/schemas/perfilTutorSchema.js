import { z } from 'zod';
import { ESPECIES, PORTES } from '../utils/petLabels';
import { TIPOS_MORADIA, RESPOSTAS, IDADE_MAX, HORAS_MAX } from '../utils/perfilTutor';

// Só formato — a regra de verdade (faixas, enums, dono do perfil) é validada de novo no backend
// (services/usuarioService.js). Números ficam como string porque vêm de <input>.
function inteiroOpcional(rotulo, maximo) {
  return z
    .string()
    .trim()
    .regex(/^\d*$/, `${rotulo} deve ser um número inteiro.`)
    .refine((valor) => valor === '' || Number(valor) <= maximo, `${rotulo} deve ser no máximo ${maximo}.`)
    .optional();
}

const resposta = z.enum(['', ...RESPOSTAS.map((r) => r.valor)]);

export const perfilTutorSchema = z
  .object({
    nome: z.string().trim().min(3, 'Nome deve ter ao menos 3 caracteres.'),
    telefone: z.string().trim().optional(),
    cidade: z.string().trim().min(1, 'Cidade é obrigatória.'),
    estado: z.string().trim().length(2, 'Estado deve ser a sigla com 2 letras.'),

    tipo_moradia: z.enum(['', ...TIPOS_MORADIA.map((t) => t.valor)], {
      errorMap: () => ({ message: 'Selecione o tipo de moradia.' }),
    }),
    tem_quintal: resposta,
    tem_outros_animais: resposta,
    renda_suficiente: resposta,
    horas_em_casa: inteiroOpcional('Horas em casa', HORAS_MAX),
    sobre: z.string().trim().max(1000, 'O texto deve ter no máximo 1000 caracteres.').optional(),

    especies: z.array(z.enum(ESPECIES.map((e) => e.valor))),
    portes: z.array(z.enum(PORTES.map((p) => p.valor))),
    idade_min: inteiroOpcional('Idade mínima', IDADE_MAX),
    idade_max: inteiroOpcional('Idade máxima', IDADE_MAX),
    raca: z.string().trim().max(100, 'Raça deve ter no máximo 100 caracteres.').optional(),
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
