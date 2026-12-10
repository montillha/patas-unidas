const favoritoRepository = require('../repositories/favoritoRepository');
const petRepository = require('../repositories/petRepository');
const { montarPet } = require('./petService');
const { ErroDeValidacao, ErroDeAutorizacao, ErroNaoEncontrado } = require('../utils/errors');

function validarPetId(valor) {
  if (!/^\d+$/.test(String(valor))) throw new ErroNaoEncontrado('Pet não encontrado.');
  return Number(valor);
}

function garantirTutor(usuarioId) {
  if (!usuarioId) throw new ErroDeAutorizacao('Apenas tutores podem favoritar pets.');
  return Number(usuarioId);
}

// Pacote 5.1. Só pets disponíveis podem ser favoritados; os já favoritados continuam na lista
// mesmo depois de adotados (com o selo "Adotado"), até o tutor remover.
async function favoritar(usuarioId, petId) {
  const tutorId = garantirTutor(usuarioId);
  const pet = await petRepository.buscarPorId(validarPetId(petId));
  if (!pet) throw new ErroNaoEncontrado('Pet não encontrado.');
  if (pet.status !== 'disponivel') {
    throw new ErroDeValidacao('Este pet já foi adotado.');
  }
  await favoritoRepository.adicionar(tutorId, pet.id);
}

async function desfavoritar(usuarioId, petId) {
  await favoritoRepository.remover(garantirTutor(usuarioId), validarPetId(petId));
}

async function listarFavoritos(usuarioId) {
  const pets = await favoritoRepository.listarPets(garantirTutor(usuarioId));
  return pets.map(montarPet);
}

module.exports = { favoritar, desfavoritar, listarFavoritos };
