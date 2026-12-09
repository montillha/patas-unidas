-- Pedidos de adoção (pacote 5.3). O tutor pede, a ONG dona do pet aprova ou recusa. Não há
-- documento/certificado de adoção: o processo formal ficou fora do escopo do projeto.
CREATE TABLE IF NOT EXISTS adocoes (
  id SERIAL PRIMARY KEY,
  pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  status VARCHAR(10) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovada', 'recusada')),
  mensagem TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  decidido_em TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_adocoes_pet_id ON adocoes(pet_id);
CREATE INDEX IF NOT EXISTS idx_adocoes_usuario_id ON adocoes(usuario_id);

-- Um tutor só tem um pedido pendente por pet, e cada pet só tem uma adoção aprovada.
CREATE UNIQUE INDEX IF NOT EXISTS uq_adocoes_pendente_por_tutor
  ON adocoes(pet_id, usuario_id) WHERE status = 'pendente';
CREATE UNIQUE INDEX IF NOT EXISTS uq_adocoes_aprovada_por_pet
  ON adocoes(pet_id) WHERE status = 'aprovada';
