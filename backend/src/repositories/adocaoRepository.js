const { pool } = require('../config/database');

// Pedido + resumo do pet, da ONG e do tutor (com a descrição 3.3, que a ONG usa para avaliar).
const SELECT_ADOCAO = `
  SELECT a.id, a.pet_id, a.usuario_id, a.status, a.mensagem, a.created_at, a.decidido_em,
         p.nome AS pet_nome, p.especie AS pet_especie, p.status AS pet_status, p.ong_id,
         (SELECT f.id FROM pet_fotos f WHERE f.pet_id = p.id ORDER BY f.posicao LIMIT 1) AS pet_foto_id,
         o.nome AS ong_nome,
         u.nome AS tutor_nome, c.email AS tutor_email, u.telefone AS tutor_telefone,
         u.cidade AS tutor_cidade, u.estado AS tutor_estado, u.tipo_moradia, u.tem_quintal,
         u.tem_outros_animais, u.renda_suficiente, u.horas_em_casa, u.sobre
  FROM adocoes a
  JOIN pets p ON p.id = a.pet_id
  JOIN ongs o ON o.id = p.ong_id
  JOIN usuarios u ON u.id = a.usuario_id
  JOIN contas c ON c.id = u.conta_id
`;

async function criar({ pet_id, usuario_id, mensagem }) {
  const { rows } = await pool.query(
    'INSERT INTO adocoes (pet_id, usuario_id, mensagem) VALUES ($1, $2, $3) RETURNING id',
    [pet_id, usuario_id, mensagem]
  );
  return rows[0];
}

async function buscarPorId(id, client = pool) {
  const { rows } = await client.query(`${SELECT_ADOCAO} WHERE a.id = $1`, [id]);
  return rows[0];
}

// Trava a linha do pedido até o fim da transação (evita duas decisões ao mesmo tempo).
async function travarPorId(id, client) {
  const { rows } = await client.query(
    `SELECT a.id, a.pet_id, a.usuario_id, a.status, p.ong_id
     FROM adocoes a JOIN pets p ON p.id = a.pet_id
     WHERE a.id = $1
     FOR UPDATE OF a`,
    [id]
  );
  return rows[0];
}

async function buscarPendente(petId, usuarioId) {
  const { rows } = await pool.query(
    "SELECT id FROM adocoes WHERE pet_id = $1 AND usuario_id = $2 AND status = 'pendente'",
    [petId, usuarioId]
  );
  return rows[0];
}

async function existeAprovada(petId, client = pool) {
  const { rows } = await client.query(
    "SELECT 1 FROM adocoes WHERE pet_id = $1 AND status = 'aprovada'",
    [petId]
  );
  return rows.length > 0;
}

// Passe `usuarioId` (pedidos do tutor) ou `ongId` (pedidos dos pets da ONG); petId e status são
// filtros opcionais, já validados pelo service.
async function listar({ usuarioId, ongId, petId, status }) {
  const condicoes = [];
  const valores = [];
  const adicionar = (sql, valor) => {
    valores.push(valor);
    condicoes.push(sql.replace('?', `$${valores.length}`));
  };

  if (usuarioId !== undefined) adicionar('a.usuario_id = ?', usuarioId);
  if (ongId !== undefined) adicionar('p.ong_id = ?', ongId);
  if (petId !== undefined) adicionar('a.pet_id = ?', petId);
  if (status !== undefined) adicionar('a.status = ?', status);

  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `${SELECT_ADOCAO} ${where}
     ORDER BY (a.status = 'pendente') DESC, a.created_at DESC, a.id DESC`,
    valores
  );
  return rows;
}

async function atualizarStatus(id, status, client = pool) {
  await client.query('UPDATE adocoes SET status = $2, decidido_em = NOW() WHERE id = $1', [id, status]);
}

// Recusa os outros pedidos pendentes de um pet (quando ele é adotado).
async function recusarPendentesDoPet(petId, exceto = null, client = pool) {
  await client.query(
    `UPDATE adocoes SET status = 'recusada', decidido_em = NOW()
     WHERE pet_id = $1 AND status = 'pendente' AND ($2::int IS NULL OR id <> $2)`,
    [petId, exceto]
  );
}

async function excluir(id) {
  await pool.query('DELETE FROM adocoes WHERE id = $1', [id]);
}

module.exports = {
  criar,
  buscarPorId,
  travarPorId,
  buscarPendente,
  existeAprovada,
  listar,
  atualizarStatus,
  recusarPendentesDoPet,
  excluir,
};
