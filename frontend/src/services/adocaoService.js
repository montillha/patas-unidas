import { api } from './api';

export const adocaoService = {
  // Tutor: { pet_id, mensagem? }. O backend recusa se o tutor não atender aos requisitos da ONG.
  solicitar: (dados) => api.post('/adocoes', dados).then((r) => r.data),
  // Tutor recebe os próprios pedidos; ONG recebe os pedidos dos pets dela (com dados do tutor).
  listar: ({ petId, status } = {}) =>
    api.get('/adocoes', { params: { pet_id: petId, status } }).then((r) => r.data),
  // ONG: status 'aprovada' ou 'recusada'.
  decidir: (id, status) => api.patch(`/adocoes/${id}`, { status }).then((r) => r.data),
  cancelar: (id) => api.delete(`/adocoes/${id}`),
};
