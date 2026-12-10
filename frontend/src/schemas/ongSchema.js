import { z } from 'zod';
import { HORAS_MAX } from '../utils/requisitosOng';

export const ongSchema = z.object({
  nome: z.string().trim().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  email: z.string().trim().email('E-mail inválido.'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres.'),
  telefone: z.string().optional(),
  endereco: z.string().trim().min(1, 'Endereço é obrigatório.'),
  cidade: z.string().trim().min(1, 'Cidade é obrigatória.'),
  estado: z.string().trim().length(2, 'Estado deve ser a sigla com 2 letras.'),
  descricao: z.string().optional(),
});

// Requisitos para adoção (5.2), editados no perfil da ONG. Só formato: a regra de verdade está
// em services/requisitoService.js no backend.
export const requisitosOngSchema = z.object({
  recusa_apartamento: z.boolean(),
  exige_quintal: z.boolean(),
  recusa_outros_animais: z.boolean(),
  exige_renda_suficiente: z.boolean(),
  horas_minimas_em_casa: z
    .string()
    .trim()
    .regex(/^\d*$/, 'Horas mínimas deve ser um número inteiro.')
    .refine((valor) => valor === '' || Number(valor) <= HORAS_MAX, `Horas mínimas deve ser no máximo ${HORAS_MAX}.`),
});

// Na edição, e-mail e senha pertencem à conta e não entram no formulário; os requisitos entram.
export const ongEdicaoSchema = ongSchema.omit({ email: true, senha: true }).merge(requisitosOngSchema);
