import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { PetGrade } from './PetGrade';
import { usuarioService } from '../../services/usuarioService';
import './CombinaComVoce.css';

// Seção de match (3.2 + 5.1): quem decide o que "combina" é o backend, a partir das preferências
// salvas no perfil do tutor.
export function CombinaComVoce() {
  const [sugestoes, setSugestoes] = useState(null);

  useEffect(() => {
    usuarioService
      .sugestoes()
      .then(setSugestoes)
      .catch(() => setSugestoes(null));
  }, []);

  if (!sugestoes) return null;

  if (!sugestoes.tem_preferencias) {
    return (
      <p className="combina__dica">
        <Icon name="heart" size={16} />
        <span>
          <Link to="/perfil">Conte suas preferências</Link> para ver os pets que combinam com você.
        </span>
      </p>
    );
  }

  return (
    <section className="combina" aria-labelledby="combina-titulo">
      <h2 id="combina-titulo" className="combina__titulo">
        <Icon name="heart" size={20} />
        Combina com você
      </h2>
      {sugestoes.pets.length > 0 ? (
        <PetGrade pets={sugestoes.pets} />
      ) : (
        <p className="combina__vazio">
          Nenhum pet disponível combina com suas preferências agora.{' '}
          <Link to="/perfil">Ajustar preferências</Link>
        </p>
      )}
    </section>
  );
}
