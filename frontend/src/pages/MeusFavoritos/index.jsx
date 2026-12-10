import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { PetGrade } from '../../components/pets/PetGrade';
import { useFavoritos } from '../../hooks/useFavoritos';
import { favoritoService } from '../../services/favoritoService';
import '../Pets/Pets.css';

export default function MeusFavoritos() {
  const { ehFavorito } = useFavoritos();
  const [pets, setPets] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    favoritoService
      .listar()
      .then(setPets)
      .catch(() => setErro('Não foi possível carregar seus favoritos.'))
      .finally(() => setCarregando(false));
  }, []);

  // Ao desmarcar o coração aqui, o card some sem precisar recarregar a lista.
  const visiveis = pets.filter((pet) => ehFavorito(pet.id));

  return (
    <div className="pets">
      <div className="pets__cabecalho">
        <h1 className="pets__titulo">Meus favoritos</h1>
      </div>

      {carregando && <Loader texto="Carregando favoritos..." />}

      {!carregando && erro && <p className="pets__mensagem pets__mensagem--erro">{erro}</p>}

      {!carregando && !erro && visiveis.length === 0 && (
        <div className="pets__mensagem">
          <p>Você ainda não favoritou nenhum pet.</p>
          <Link to="/pets">
            <Button variant="accent">Ver pets disponíveis</Button>
          </Link>
        </div>
      )}

      {!carregando && !erro && visiveis.length > 0 && <PetGrade pets={visiveis} />}
    </div>
  );
}
