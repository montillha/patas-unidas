import { api } from './api';

export const usuarioService = {
  criar: (dados) => api.post('/usuarios', dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/usuarios/${id}`, dados).then((r) => r.data),
};
