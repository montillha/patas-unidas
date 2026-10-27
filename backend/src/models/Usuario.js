// Representa o formato da entidade Usuario (tutor/adotante). Como não usamos ORM, este arquivo
// documenta o shape esperado e serve de referência única para repositories/services/controllers.

/**
 * @typedef {Object} PreferenciasUsuario
 * @property {string[]} especies - subconjunto de ESPECIES; vazio = sem preferência
 * @property {string[]} portes - subconjunto de PORTES; vazio = sem preferência
 * @property {number|null} idade_min - anos, 0 a 40
 * @property {number|null} idade_max - anos, 0 a 40, nunca menor que idade_min
 * @property {string|null} raca
 */

/**
 * @typedef {Object} Usuario
 * @property {number} id
 * @property {number} conta_id
 * @property {string} nome
 * @property {string} [email] - vem do JOIN com contas, não é coluna própria
 * @property {string} [telefone]
 * @property {string} cidade
 * @property {string} estado - sigla com 2 letras
 * @property {'casa'|'apartamento'|'outro'|null} tipo_moradia - descrição para avaliação (3.3)
 * @property {boolean|null} tem_quintal
 * @property {boolean|null} tem_outros_animais
 * @property {boolean|null} renda_suficiente
 * @property {number|null} horas_em_casa - horas por dia, 0 a 24
 * @property {string|null} sobre - texto livre
 * @property {PreferenciasUsuario} preferencias - vem da tabela preferencias_usuario (3.2)
 * @property {string} created_at
 */

module.exports = {};
