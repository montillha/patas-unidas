-- Preferências do tutor (pacote 3.2). Lista vazia significa "sem preferência" para aquele campo.
CREATE TABLE IF NOT EXISTS preferencias_usuario (
  usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  especies TEXT[] NOT NULL DEFAULT '{}' CHECK (especies <@ ARRAY['gato', 'cachorro']::TEXT[]),
  portes TEXT[] NOT NULL DEFAULT '{}' CHECK (portes <@ ARRAY['pequeno', 'medio', 'grande']::TEXT[]),
  idade_min SMALLINT CHECK (idade_min BETWEEN 0 AND 40),
  idade_max SMALLINT CHECK (idade_max BETWEEN 0 AND 40),
  raca VARCHAR(100),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CHECK (idade_min IS NULL OR idade_max IS NULL OR idade_min <= idade_max)
);

-- Descrição do tutor para avaliação (pacote 3.3). Campos nulos = ainda não informado.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS tipo_moradia VARCHAR(12)
  CHECK (tipo_moradia IN ('casa', 'apartamento', 'outro'));
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS tem_quintal BOOLEAN;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS tem_outros_animais BOOLEAN;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS renda_suficiente BOOLEAN;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS horas_em_casa SMALLINT
  CHECK (horas_em_casa BETWEEN 0 AND 24);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS sobre TEXT;
