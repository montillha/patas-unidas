import { z } from 'zod';

export const MENSAGEM_MAX = 500;

// Pedido de adoção (5.3). Só formato: requisitos, pet disponível e pedido duplicado são
// verificados no backend (services/adocaoService.js).
export const adocaoSchema = z.object({
  mensagem: z
    .string()
    .trim()
    .max(MENSAGEM_MAX, `A mensagem deve ter no máximo ${MENSAGEM_MAX} caracteres.`)
    .optional(),
});
