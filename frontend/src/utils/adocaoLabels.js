import { TIPOS_MORADIA } from './perfilTutor';

export const STATUS_ADOCAO = {
  pendente: 'Aguardando a ONG',
  aprovada: 'Aprovada',
  recusada: 'Recusada',
};

function simNao(valor, sim, nao) {
  if (valor === true) return sim;
  if (valor === false) return nao;
  return null;
}

// Descrição do tutor (3.3) em frases curtas, para a ONG avaliar o pedido. Campos não
// preenchidos aparecem como "não informado".
export function resumoDoTutor(tutor) {
  const moradia = TIPOS_MORADIA.find((tipo) => tipo.valor === tutor.tipo_moradia)?.label;
  return [
    `Moradia: ${moradia ? moradia.toLowerCase() : 'não informado'}`,
    simNao(tutor.tem_quintal, 'Tem quintal', 'Não tem quintal') ?? 'Quintal: não informado',
    simNao(tutor.tem_outros_animais, 'Tem outros animais', 'Não tem outros animais') ??
      'Outros animais: não informado',
    simNao(tutor.renda_suficiente, 'Tem renda para manter o animal', 'Sem renda suficiente declarada') ??
      'Renda: não informado',
    tutor.horas_em_casa === null || tutor.horas_em_casa === undefined
      ? 'Horas em casa: não informado'
      : `Fica ${tutor.horas_em_casa}h por dia em casa`,
  ];
}

export function formatarData(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR');
}
