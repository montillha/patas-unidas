const { pool } = require('../config/database');

const SELECT_USUARIO = `
  SELECT u.id, u.conta_id, u.nome, c.email, u.telefone, u.cidade, u.estado,
         u.tipo_moradia, u.tem_quintal, u.tem_outros_animais, u.renda_suficiente,
         u.horas_em_casa, u.sobre, u.created_at,
         p.usuario_id AS pref_usuario_id, p.especies AS pref_especies, p.portes AS pref_portes,
         p.idade_min AS pref_idade_min, p.idade_max AS pref_idade_max, p.raca AS pref_raca
  FROM usuarios u
  JOIN contas c ON c.id = u.conta_id
  LEFT JOIN preferencias_usuario p ON p.usuario_id = u.id
`;

// Junta as colunas do LEFT JOIN em `preferencias`. Quem nunca salvou preferências recebe o
// objeto "vazio" (sem restrição), para o front não precisar tratar null.
function montarUsuario(row) {
  if (!row) return row;
  const {
    pref_usuario_id, pref_especies, pref_portes, pref_idade_min, pref_idade_max, pref_raca,
    ...usuario
  } = row;
  return {
    ...usuario,
    preferencias: {
      especies: pref_especies || [],
      portes: pref_portes || [],
      idade_min: pref_idade_min ?? null,
      idade_max: pref_idade_max ?? null,
      raca: pref_raca ?? null,
    },
  };
}

async function criar({ conta_id, nome, telefone, cidade, estado }, client = pool) {
  const query = `
    INSERT INTO usuarios (conta_id, nome, telefone, cidade, estado)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, conta_id, nome, telefone, cidade, estado, created_at
  `;
  const valores = [conta_id, nome, telefone, cidade, estado];
  const { rows } = await client.query(query, valores);
  return rows[0];
}

async function buscarPorId(id) {
  const { rows } = await pool.query(`${SELECT_USUARIO} WHERE u.id = $1`, [id]);
  return montarUsuario(rows[0]);
}

async function buscarPorContaId(conta_id) {
  const { rows } = await pool.query(`${SELECT_USUARIO} WHERE u.conta_id = $1`, [conta_id]);
  return montarUsuario(rows[0]);
}

async function atualizar(
  id,
  {
    nome, telefone, cidade, estado, tipo_moradia, tem_quintal, tem_outros_animais,
    renda_suficiente, horas_em_casa, sobre,
  },
  client = pool
) {
  await client.query(
    `UPDATE usuarios
     SET nome = $1, telefone = $2, cidade = $3, estado = $4, tipo_moradia = $5,
         tem_quintal = $6, tem_outros_animais = $7, renda_suficiente = $8,
         horas_em_casa = $9, sobre = $10
     WHERE id = $11`,
    [
      nome, telefone, cidade, estado, tipo_moradia, tem_quintal, tem_outros_animais,
      renda_suficiente, horas_em_casa, sobre, id,
    ]
  );
}

async function salvarPreferencias(
  usuarioId,
  { especies, portes, idade_min, idade_max, raca },
  client = pool
) {
  await client.query(
    `INSERT INTO preferencias_usuario (usuario_id, especies, portes, idade_min, idade_max, raca)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (usuario_id) DO UPDATE
     SET especies = EXCLUDED.especies, portes = EXCLUDED.portes, idade_min = EXCLUDED.idade_min,
         idade_max = EXCLUDED.idade_max, raca = EXCLUDED.raca, updated_at = NOW()`,
    [usuarioId, especies, portes, idade_min, idade_max, raca]
  );
}

module.exports = { criar, buscarPorId, buscarPorContaId, atualizar, salvarPreferencias };
