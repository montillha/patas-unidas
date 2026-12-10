import { Icon } from '../common/Icon';
import { useFavoritos } from '../../hooks/useFavoritos';
import './BotaoFavorito.css';

// Coração de favoritar (5.1). Só aparece para tutor logado. Um pet adotado ainda pode ser
// removido dos favoritos, mas não adicionado.
export function BotaoFavorito({ pet, tamanho = 'normal', onErro }) {
  const { ehTutor, ehFavorito, alternar } = useFavoritos();
  if (!ehTutor) return null;

  const favorito = ehFavorito(pet.id);
  if (!favorito && pet.status !== 'disponivel') return null;

  async function clicar(evento) {
    evento.preventDefault();
    evento.stopPropagation();
    const erro = await alternar(pet.id);
    if (erro) onErro?.(erro);
  }

  const rotulo = favorito ? `Remover ${pet.nome} dos favoritos` : `Favoritar ${pet.nome}`;

  return (
    <button
      type="button"
      className={`botao-favorito botao-favorito--${tamanho}${favorito ? ' botao-favorito--ativo' : ''}`}
      aria-pressed={favorito}
      aria-label={rotulo}
      title={rotulo}
      onClick={clicar}
    >
      <Icon name="heart" size={tamanho === 'grande' ? 22 : 18} />
    </button>
  );
}
