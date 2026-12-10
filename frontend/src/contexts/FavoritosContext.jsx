import { createContext, useCallback, useEffect, useState } from 'react';
import { favoritoService } from '../services/favoritoService';
import { useAuth } from '../hooks/useAuth';

export const FavoritosContext = createContext(null);

// Guarda os ids dos pets favoritados pelo tutor logado, para todos os corações da tela
// (cards, detalhes, página de favoritos) ficarem em sincronia sem cada um buscar na API.
export function FavoritosProvider({ children }) {
  const { conta } = useAuth();
  const ehTutor = conta?.tipo === 'usuario';
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    if (!ehTutor) {
      setIds(new Set());
      return;
    }
    favoritoService
      .listar()
      .then((pets) => setIds(new Set(pets.map((pet) => pet.id))))
      .catch(() => setIds(new Set()));
  }, [ehTutor, conta?.id]);

  const ehFavorito = useCallback((petId) => ids.has(petId), [ids]);

  // Atualiza na hora e desfaz se a API recusar. Devolve a mensagem de erro, se houver.
  const alternar = useCallback(
    async (petId) => {
      const estava = ids.has(petId);
      const aplicar = (favoritar) =>
        setIds((atual) => {
          const novo = new Set(atual);
          if (favoritar) novo.add(petId);
          else novo.delete(petId);
          return novo;
        });

      aplicar(!estava);
      try {
        if (estava) await favoritoService.remover(petId);
        else await favoritoService.adicionar(petId);
        return null;
      } catch (err) {
        aplicar(estava);
        return err.response?.data?.erro || 'Não foi possível atualizar os favoritos.';
      }
    },
    [ids]
  );

  return (
    <FavoritosContext.Provider value={{ ehTutor, ehFavorito, alternar }}>
      {children}
    </FavoritosContext.Provider>
  );
}
