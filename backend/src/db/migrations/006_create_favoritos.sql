-- Favoritos do tutor (pacote 5.1). Some junto com o tutor ou com o pet.
CREATE TABLE IF NOT EXISTS favoritos (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, pet_id)
);

CREATE INDEX IF NOT EXISTS idx_favoritos_pet_id ON favoritos(pet_id);
