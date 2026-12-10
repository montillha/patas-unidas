-- Requisitos que a ONG exige do tutor (pacote 5.2). Espelham a descrição do tutor (3.3,
-- migration 005). Os valores padrão não restringem nada, então ONGs já cadastradas continuam
-- aceitando qualquer tutor até configurarem os requisitos.
ALTER TABLE ongs ADD COLUMN IF NOT EXISTS aceita_apartamento BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE ongs ADD COLUMN IF NOT EXISTS exige_quintal BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ongs ADD COLUMN IF NOT EXISTS aceita_outros_animais BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE ongs ADD COLUMN IF NOT EXISTS exige_renda_suficiente BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ongs ADD COLUMN IF NOT EXISTS horas_minimas_em_casa SMALLINT
  CHECK (horas_minimas_em_casa BETWEEN 0 AND 24);
