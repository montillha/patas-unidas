const { withTransaction } = require('../config/database');
const petRepository = require('../repositories/petRepository');
const petFotoRepository = require('../repositories/petFotoRepository');
const adocaoRepository = require('../repositories/adocaoRepository');
const { ESPECIES, PORTES, STATUS, MAX_FOTOS } = require('../models/Pet');
const { detectarMime } = require('../utils/imagem');
const {
  ErroDeValidacao,
  ErroDeAutorizacao,
  ErroDeConflito,
  ErroNaoEncontrado,
} = require('../utils/errors');

const POSICOES_FOTO = [0, 1];
const NOME_MIN = 2;
const NOME_MAX = 100;
const RACA_MAX = 100;
const DESCRICAO_MAX = 1000;
const IDADE_MAX = 40;

// Multipart envia tudo como string; JSON puro pode mandar boolean de verdade.
function paraBoolean(valor) {
  return valor === true || valor === 'true' || valor === 'on' || valor === '1' || valor === 1;
}

function textoOpcional(valor) {
  const texto = typeof valor === 'string' ? valor.trim() : '';
  return texto || null;
}

function paraIdadeInteira(valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') return NaN;
  return Number(valor);
}

function validarCampos(dados = {}) {
  const nome = typeof dados.nome === 'string' ? dados.nome.trim() : '';
  if (nome.length < NOME_MIN) {
    throw new ErroDeValidacao(`Nome deve ter ao menos ${NOME_MIN} caracteres.`);
  }
  if (nome.length > NOME_MAX) {
    throw new ErroDeValidacao(`Nome deve ter no máximo ${NOME_MAX} caracteres.`);
  }

  if (!ESPECIES.includes(dados.especie)) {
    throw new ErroDeValidacao('Espécie deve ser gato ou cachorro.');
  }
  if (!PORTES.includes(dados.porte)) {
    throw new ErroDeValidacao('Porte deve ser pequeno, médio ou grande.');
  }

  const idade = paraIdadeInteira(dados.idade_anos);
  if (!Number.isInteger(idade) || idade < 0 || idade > IDADE_MAX) {
    throw new ErroDeValidacao(`Idade deve ser um número inteiro entre 0 e ${IDADE_MAX}.`);
  }

  const raca = textoOpcional(dados.raca);
  if (raca && raca.length > RACA_MAX) {
    throw new ErroDeValidacao(`Raça deve ter no máximo ${RACA_MAX} caracteres.`);
  }

  const descricao = textoOpcional(dados.descricao);
  if (descricao && descricao.length > DESCRICAO_MAX) {
    throw new ErroDeValidacao(`Descrição deve ter no máximo ${DESCRICAO_MAX} caracteres.`);
  }

  return {
    nome,
    especie: dados.especie,
    porte: dados.porte,
    idade_anos: idade,
    raca,
    descricao,
    vacinado: paraBoolean(dados.vacinado),
    castrado: paraBoolean(dados.castrado),
  };
}

function validarId(valor) {
  if (!/^\d+$/.test(String(valor))) throw new ErroNaoEncontrado('Pet não encontrado.');
  return Number(valor);
}

function validarArquivos(arquivos = []) {
  if (arquivos.length > MAX_FOTOS) {
    throw new ErroDeValidacao(`Envie no máximo ${MAX_FOTOS} fotos.`);
  }
  return arquivos.map((arquivo) => {
    const mime_type = detectarMime(arquivo.buffer);
    if (!mime_type) throw new ErroDeValidacao('As fotos devem ser JPG, PNG ou WebP.');
    return { mime_type, dados: arquivo.buffer };
  });
}

function normalizarIdsParaRemover(valor) {
  if (valor === undefined || valor === null || valor === '') return [];
  const lista = Array.isArray(valor) ? valor : [valor];
  return lista.map((item) => {
    if (!/^\d+$/.test(String(item))) throw new ErroDeValidacao('Foto a remover inválida.');
    return Number(item);
  });
}

function montarPet(pet) {
  const { fotos_ids, ...resto } = pet;
  return {
    ...resto,
    fotos: fotos_ids.map((fotoId) => ({ id: fotoId, url: `/api/pets/${pet.id}/fotos/${fotoId}` })),
  };
}

async function carregarPet(id) {
  const pet = await petRepository.buscarPorId(validarId(id));
  if (!pet) throw new ErroNaoEncontrado('Pet não encontrado.');
  return pet;
}

function garantirDono(pet, ongId) {
  if (!ongId || pet.ong_id !== Number(ongId)) {
    throw new ErroDeAutorizacao('Você não tem permissão para alterar este pet.');
  }
}

const STATUS_TODOS = 'todos';

// Query string vazia (`?cidade=`) conta como "sem filtro".
function filtroInformado(valor) {
  return valor !== undefined && valor !== null && String(valor).trim() !== '';
}

function idadeDoFiltro(valor, campo) {
  if (!filtroInformado(valor)) return undefined;
  if (!/^\d+$/.test(String(valor).trim()) || Number(valor) > IDADE_MAX) {
    throw new ErroDeValidacao(`${campo} deve ser um número inteiro de 0 a ${IDADE_MAX}.`);
  }
  return Number(valor);
}

// Pacote 4.1: valida e normaliza os filtros da listagem. Sem `status`, lista só os disponíveis;
// `status=todos` desliga o filtro de status (usado pela ONG para ver também os adotados).
function normalizarFiltros(filtros = {}) {
  const { ongId, status, estado, cidade, especie, porte } = filtros;

  if (filtroInformado(ongId) && !/^\d+$/.test(String(ongId))) {
    throw new ErroDeValidacao('ong_id inválido.');
  }
  const statusFinal = filtroInformado(status) ? status : 'disponivel';
  if (statusFinal !== STATUS_TODOS && !STATUS.includes(statusFinal)) {
    throw new ErroDeValidacao('Status deve ser disponivel, adotado ou todos.');
  }
  if (filtroInformado(estado) && !/^[A-Za-z]{2}$/.test(String(estado).trim())) {
    throw new ErroDeValidacao('Estado deve ser a sigla com 2 letras.');
  }
  if (filtroInformado(especie) && !ESPECIES.includes(especie)) {
    throw new ErroDeValidacao('Espécie deve ser gato ou cachorro.');
  }
  if (filtroInformado(porte) && !PORTES.includes(porte)) {
    throw new ErroDeValidacao('Porte deve ser pequeno, médio ou grande.');
  }

  const idadeMin = idadeDoFiltro(filtros.idadeMin, 'Idade mínima');
  const idadeMax = idadeDoFiltro(filtros.idadeMax, 'Idade máxima');
  if (idadeMin !== undefined && idadeMax !== undefined && idadeMin > idadeMax) {
    throw new ErroDeValidacao('Idade mínima não pode ser maior que a máxima.');
  }

  return {
    ongId: filtroInformado(ongId) ? Number(ongId) : undefined,
    status: statusFinal === STATUS_TODOS ? undefined : statusFinal,
    estado: filtroInformado(estado) ? String(estado).trim().toUpperCase() : undefined,
    cidade: filtroInformado(cidade) ? String(cidade).trim() : undefined,
    especie: filtroInformado(especie) ? especie : undefined,
    porte: filtroInformado(porte) ? porte : undefined,
    idadeMin,
    idadeMax,
  };
}

async function listarPets(filtros = {}) {
  const pets = await petRepository.listar(normalizarFiltros(filtros));
  return pets.map(montarPet);
}

async function buscarPetPorId(id) {
  return montarPet(await carregarPet(id));
}

async function criarPet(dados, ongId, arquivos = []) {
  if (!ongId) throw new ErroDeAutorizacao('Apenas ONGs podem cadastrar pets.');

  const campos = validarCampos(dados);
  const fotos = validarArquivos(arquivos);

  const id = await withTransaction(async (client) => {
    const criado = await petRepository.criar({ ong_id: Number(ongId), ...campos }, client);
    for (const [indice, foto] of fotos.entries()) {
      await petFotoRepository.inserir({ pet_id: criado.id, posicao: indice, ...foto }, client);
    }
    return criado.id;
  });

  return buscarPetPorId(id);
}

async function atualizarPet(id, dados, ongId, arquivos = []) {
  const pet = await carregarPet(id);
  garantirDono(pet, ongId);

  const campos = validarCampos(dados);
  const novas = validarArquivos(arquivos);
  const idsParaRemover = normalizarIdsParaRemover(dados?.remover_fotos);

  await withTransaction(async (client) => {
    const existentes = await petFotoRepository.listarPorPet(pet.id, client);
    const idsExistentes = existentes.map((foto) => foto.id);

    if (idsParaRemover.some((fotoId) => !idsExistentes.includes(fotoId))) {
      throw new ErroDeValidacao('Foto a remover não pertence a este pet.');
    }

    const restantes = existentes.filter((foto) => !idsParaRemover.includes(foto.id));
    if (restantes.length + novas.length > MAX_FOTOS) {
      throw new ErroDeValidacao(`Cada pet pode ter no máximo ${MAX_FOTOS} fotos.`);
    }

    await petRepository.atualizar(pet.id, campos, client);
    await petFotoRepository.removerPorIds(idsParaRemover, pet.id, client);

    const ocupadas = restantes.map((foto) => foto.posicao);
    const livres = POSICOES_FOTO.filter((posicao) => !ocupadas.includes(posicao));
    for (const [indice, foto] of novas.entries()) {
      await petFotoRepository.inserir({ pet_id: pet.id, posicao: livres[indice], ...foto }, client);
    }
  });

  return buscarPetPorId(pet.id);
}

async function alterarStatus(id, status, ongId) {
  const pet = await carregarPet(id);
  garantirDono(pet, ongId);

  if (!STATUS.includes(status)) {
    throw new ErroDeValidacao('Status deve ser disponivel ou adotado.');
  }

  await withTransaction(async (client) => {
    // Pet adotado pelo fluxo de adoção (5.3) não volta a ficar disponível por aqui: o registro da
    // adoção aprovada continuaria valendo e bloquearia uma nova aprovação.
    if (status === 'disponivel' && (await adocaoRepository.existeAprovada(pet.id, client))) {
      throw new ErroDeConflito('Este pet tem uma adoção aprovada e não pode voltar a ficar disponível.');
    }
    await petRepository.atualizarStatus(pet.id, status, client);
    // Adoção registrada fora do sistema: os pedidos que estavam esperando são recusados.
    if (status === 'adotado') await adocaoRepository.recusarPendentesDoPet(pet.id, null, client);
  });
  return buscarPetPorId(pet.id);
}

async function excluirPet(id, ongId) {
  const pet = await carregarPet(id);
  garantirDono(pet, ongId);
  await petRepository.excluir(pet.id);
}

async function buscarFoto(petId, fotoId) {
  if (!/^\d+$/.test(String(petId)) || !/^\d+$/.test(String(fotoId))) {
    throw new ErroNaoEncontrado('Foto não encontrada.');
  }
  const foto = await petFotoRepository.buscarPorId(Number(fotoId), Number(petId));
  if (!foto) throw new ErroNaoEncontrado('Foto não encontrada.');
  return foto;
}

module.exports = {
  validarCampos,
  normalizarFiltros,
  montarPet,
  listarPets,
  buscarPetPorId,
  criarPet,
  atualizarPet,
  alterarStatus,
  excluirPet,
  buscarFoto,
};
