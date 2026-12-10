import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { BotaoFavorito } from './BotaoFavorito';
import { formatarIdade, rotuloEspecie, rotuloPorte } from '../../utils/petLabels';
import './PetCard.css';

// O coração fica fora do <Link> (botão dentro de link não é HTML válido) e é posicionado por cima.
export function PetCard({ pet }) {
  const capa = pet.fotos?.[0];
  const adotado = pet.status === 'adotado';

  return (
    <div className="pet-card">
      <Link to={`/pets/${pet.id}`} className="pet-card__link">
        <div className="pet-card__capa">
          {capa ? (
            <img src={capa.url} alt={`Foto de ${pet.nome}`} className="pet-card__foto" loading="lazy" />
          ) : (
            <span className="pet-card__placeholder" aria-hidden="true">
              <Icon name={pet.especie === 'gato' ? 'cat' : 'dog'} size={44} />
            </span>
          )}
          {adotado && <span className="pet-card__selo">Adotado</span>}
        </div>

        <div className="pet-card__corpo">
          <h3 className="pet-card__nome">
            {pet.nome} · {rotuloEspecie(pet.especie)}
          </h3>
          <p className="pet-card__detalhe">
            {formatarIdade(pet.idade_anos)} · {rotuloPorte(pet.porte)}
          </p>
          {pet.cidade && (
            <p className="pet-card__detalhe">
              {pet.cidade}, {pet.estado}
            </p>
          )}
        </div>
      </Link>

      <div className="pet-card__favorito">
        <BotaoFavorito pet={pet} />
      </div>
    </div>
  );
}
