import { api } from './api';

export const favoritoService = {
  listar: () => api.get('/usuarios/me/favoritos').then((r) => r.data),
  adicionar: (petId) => api.post(`/usuarios/me/favoritos/${petId}`),
  remover: (petId) => api.delete(`/usuarios/me/favoritos/${petId}`),
};
