const { pool } = require('../config/database');

const SELECT_ONG = `
  SELECT o.id, o.conta_id, o.nome, c.email, o.telefone, o.endereco, o.cidade, o.estado, o.descricao,
         o.aceita_apartamento, o.exige_quintal, o.aceita_outros_animais, o.exige_renda_suficiente,
         o.horas_minimas_em_casa, o.created_at
  FROM ongs o
  JOIN contas c ON c.id = o.conta_id
`;

async function criar({ conta_id, nome, telefone, endereco, cidade, estado, descricao }, client = pool) {
  const query = `
    INSERT INTO ongs (conta_id, nome, telefone, endereco, cidade, estado, descricao)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, conta_id, nome, telefone, endereco, cidade, estado, descricao, created_at
  `;
  const valores = [conta_id, nome, telefone, endereco, cidade, estado, descricao];
  const { rows } = await client.query(query, valores);
  return rows[0];
}

async function buscarPorId(id) {
  const { rows } = await pool.query(`${SELECT_ONG} WHERE o.id = $1`, [id]);
  return rows[0];
}

async function buscarPorContaId(conta_id) {
  const { rows } = await pool.query(`${SELECT_ONG} WHERE o.conta_id = $1`, [conta_id]);
  return rows[0];
}

async function listar() {
  const { rows } = await pool.query(`${SELECT_ONG} ORDER BY o.nome`);
  return rows;
}

async function atualizar(
  id,
  {
    nome, telefone, endereco, cidade, estado, descricao,
    aceita_apartamento, exige_quintal, aceita_outros_animais, exige_renda_suficiente,
    horas_minimas_em_casa,
  }
) {
  await pool.query(
    `UPDATE ongs
     SET nome = $1, telefone = $2, endereco = $3, cidade = $4, estado = $5, descricao = $6,
         aceita_apartamento = $7, exige_quintal = $8, aceita_outros_animais = $9,
         exige_renda_suficiente = $10, horas_minimas_em_casa = $11
     WHERE id = $12`,
    [
      nome, telefone, endereco, cidade, estado, descricao,
      aceita_apartamento, exige_quintal, aceita_outros_animais, exige_renda_suficiente,
      horas_minimas_em_casa, id,
    ]
  );
}

module.exports = { criar, buscarPorId, buscarPorContaId, listar, atualizar };
