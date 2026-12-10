const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../src/config/database');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: {}, withTransaction: async (callback) => callback({}) },
};

const favoritoRepository = require('../src/repositories/favoritoRepository');
const petRepository = require('../src/repositories/petRepository');
const favoritoService = require('../src/services/favoritoService');

const pets = {
  10: { id: 10, ong_id: 1, nome: 'Mel', status: 'disponivel', fotos_ids: [4] },
  11: { id: 11, ong_id: 1, nome: 'Thor', status: 'adotado', fotos_ids: [] },
};

let adicionados;
let removidos;

beforeEach(() => {
  adicionados = [];
  removidos = [];
  petRepository.buscarPorId = async (id) => pets[id];
  favoritoRepository.adicionar = async (usuarioId, petId) => adicionados.push([usuarioId, petId]);
  favoritoRepository.remover = async (usuarioId, petId) => removidos.push([usuarioId, petId]);
  favoritoRepository.listarPets = async () => [pets[10], pets[11]];
});

describe('favoritar', () => {
  test('favorita um pet disponível', async () => {
    await favoritoService.favoritar(3, '10');
    assert.deepEqual(adicionados, [[3, 10]]);
  });

  test('não favorita pet adotado', async () => {
    await assert.rejects(favoritoService.favoritar(3, '11'), { status: 400 });
    assert.deepEqual(adicionados, []);
  });

  test('404 para pet inexistente ou id inválido', async () => {
    await assert.rejects(favoritoService.favoritar(3, '99'), { status: 404 });
    await assert.rejects(favoritoService.favoritar(3, 'abc'), { status: 404 });
    assert.deepEqual(adicionados, []);
  });

  test('exige um tutor logado', async () => {
    await assert.rejects(favoritoService.favoritar(undefined, '10'), { status: 403 });
  });
});

describe('desfavoritar', () => {
  test('remove o favorito do tutor', async () => {
    await favoritoService.desfavoritar(3, '10');
    assert.deepEqual(removidos, [[3, 10]]);
  });

  test('404 para id inválido', async () => {
    await assert.rejects(favoritoService.desfavoritar(3, '1;drop'), { status: 404 });
  });
});

describe('listarFavoritos', () => {
  test('devolve os pets no formato da API (com urls de foto)', async () => {
    const lista = await favoritoService.listarFavoritos(3);
    assert.equal(lista.length, 2);
    assert.deepEqual(lista[0].fotos, [{ id: 4, url: '/api/pets/10/fotos/4' }]);
    assert.equal('fotos_ids' in lista[0], false);
  });
});
