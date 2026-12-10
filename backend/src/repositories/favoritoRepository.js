const { pool } = require('../config/database');
const { SELECT_PET } = require('./petRepository');

// Idempotente: favoritar duas vezes não gera erro nem linha duplicada.
async function adicionar(usuarioId, petId) {
  await pool.query(
    `INSERT INTO favoritos (usuario_id, pet_id) VALUES ($1, $2)
     ON CONFLICT (usuario_id, pet_id) DO NOTHING`,
    [usuarioId, petId]
  );
}

async function remover(usuarioId, petId) {
  await pool.query('DELETE FROM favoritos WHERE usuario_id = $1 AND pet_id = $2', [usuarioId, petId]);
}

// Pets favoritados, no mesmo formato da listagem de pets (mais recente primeiro).
async function listarPets(usuarioId) {
  const { rows } = await pool.query(
    `${SELECT_PET}
     JOIN favoritos fav ON fav.pet_id = p.id
     WHERE fav.usuario_id = $1
     ORDER BY fav.created_at DESC, p.id DESC`,
    [usuarioId]
  );
  return rows;
}

module.exports = { adicionar, remover, listarPets };
