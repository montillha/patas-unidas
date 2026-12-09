const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../src/config/database');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: {}, withTransaction: async (callback) => callback({}) },
};

const usuarioRepository = require('../src/repositories/usuarioRepository');
const petRepository = require('../src/repositories/petRepository');
const matchService = require('../src/services/matchService');

const SEM_PREFERENCIAS = { especies: [], portes: [], idade_min: null, idade_max: null, raca: null };

function pet(id, campos) {
  return { id, especie: 'gato', porte: 'pequeno', idade_anos: 2, raca: null, estado: 'PE', fotos_ids: [], ...campos };
}

describe('combinaComPreferencias', () => {
  test('sem preferências, qualquer pet combina', () => {
    assert.equal(matchService.combinaComPreferencias(pet(1), SEM_PREFERENCIAS), true);
  });

  test('espécie e porte precisam estar na lista escolhida', () => {
    const prefs = { ...SEM_PREFERENCIAS, especies: ['cachorro'], portes: ['medio', 'grande'] };
    assert.equal(matchService.combinaComPreferencias(pet(1, { especie: 'cachorro', porte: 'medio' }), prefs), true);
    assert.equal(matchService.combinaComPreferencias(pet(1, { especie: 'gato', porte: 'medio' }), prefs), false);
    assert.equal(matchService.combinaComPreferencias(pet(1, { especie: 'cachorro', porte: 'pequeno' }), prefs), false);
  });

  test('faixa de idade inclusiva, com 0 contando como valor', () => {
    const prefs = { ...SEM_PREFERENCIAS, idade_min: 0, idade_max: 3 };
    assert.equal(matchService.combinaComPreferencias(pet(1, { idade_anos: 0 }), prefs), true);
    assert.equal(matchService.combinaComPreferencias(pet(1, { idade_anos: 3 }), prefs), true);
    assert.equal(matchService.combinaComPreferencias(pet(1, { idade_anos: 4 }), prefs), false);
    assert.equal(
      matchService.combinaComPreferencias(pet(1, { idade_anos: 1 }), { ...SEM_PREFERENCIAS, idade_min: 2 }),
      false
    );
  });

  test('raça compara sem acento e sem diferenciar maiúsculas', () => {
    const prefs = { ...SEM_PREFERENCIAS, raca: 'siames' };
    assert.equal(matchService.combinaComPreferencias(pet(1, { raca: 'Siamês' }), prefs), true);
    assert.equal(matchService.combinaComPreferencias(pet(1, { raca: 'Persa' }), prefs), false);
    assert.equal(matchService.combinaComPreferencias(pet(1, { raca: null }), prefs), false);
  });
});

describe('temPreferencias', () => {
  test('detecta qualquer campo preenchido, inclusive idade 0', () => {
    assert.equal(matchService.temPreferencias(SEM_PREFERENCIAS), false);
    assert.equal(matchService.temPreferencias({ ...SEM_PREFERENCIAS, idade_min: 0 }), true);
    assert.equal(matchService.temPreferencias({ ...SEM_PREFERENCIAS, portes: ['grande'] }), true);
  });
});

describe('sugerirPets', () => {
  let usuario;

  beforeEach(() => {
    usuario = { id: 3, estado: 'SP', preferencias: { ...SEM_PREFERENCIAS, especies: ['gato'] } };
    usuarioRepository.buscarPorId = async (id) => (id === 3 ? usuario : undefined);
    petRepository.listar = async () => [
      pet(1, { estado: 'PE' }),
      pet(2, { especie: 'cachorro', estado: 'SP' }),
      pet(3, { estado: 'SP' }),
    ];
  });

  test('filtra pelos gostos do tutor e põe o mesmo estado primeiro', async () => {
    const resultado = await matchService.sugerirPets(3);
    assert.equal(resultado.tem_preferencias, true);
    assert.deepEqual(resultado.pets.map((p) => p.id), [3, 1]);
  });

  test('tutor sem preferências não recebe sugestões', async () => {
    usuario.preferencias = SEM_PREFERENCIAS;
    assert.deepEqual(await matchService.sugerirPets(3), { tem_preferencias: false, pets: [] });
  });

  test('exige tutor existente', async () => {
    await assert.rejects(matchService.sugerirPets(undefined), { status: 403 });
    await assert.rejects(matchService.sugerirPets(99), { status: 404 });
  });
});
