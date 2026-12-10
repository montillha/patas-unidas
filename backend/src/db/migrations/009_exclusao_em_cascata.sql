-- Exclusão de perfil (critério de aceitação "perfis editáveis e excluíveis"). Apagar a conta
-- apaga o perfil e tudo que depende dele:
--   conta de ONG   -> ong -> pets -> fotos, favoritos e pedidos de adoção desses pets
--   conta de tutor -> usuario -> preferências, favoritos e pedidos de adoção dele
-- (preferencias_usuario, pet_fotos, favoritos e adocoes já têm ON DELETE CASCADE.)
ALTER TABLE ongs DROP CONSTRAINT IF EXISTS ongs_conta_id_fkey;
ALTER TABLE ongs ADD CONSTRAINT ongs_conta_id_fkey
  FOREIGN KEY (conta_id) REFERENCES contas(id) ON DELETE CASCADE;

ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_conta_id_fkey;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_conta_id_fkey
  FOREIGN KEY (conta_id) REFERENCES contas(id) ON DELETE CASCADE;

ALTER TABLE pets DROP CONSTRAINT IF EXISTS pets_ong_id_fkey;
ALTER TABLE pets ADD CONSTRAINT pets_ong_id_fkey
  FOREIGN KEY (ong_id) REFERENCES ongs(id) ON DELETE CASCADE;
