import { api } from './api';

export const usuarioService = {
  criar: (dados) => api.post('/usuarios', dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/usuarios/${id}`, dados).then((r) => r.data),
  // Pets disponíveis que combinam com as preferências do tutor logado: { tem_preferencias, pets }.
  sugestoes: () => api.get('/usuarios/me/sugestoes').then((r) => r.data),
};
