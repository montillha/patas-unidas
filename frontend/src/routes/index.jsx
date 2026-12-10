import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import CadastroOng from '../pages/CadastroOng';
import ListaOngs from '../pages/ListaOngs';
import DetalhesOng from '../pages/DetalhesOng';
import EditarOng from '../pages/EditarOng';
import Login from '../pages/Login';
import CadastroUsuario from '../pages/CadastroUsuario';
import MeuPerfil from '../pages/MeuPerfil';
import Pets from '../pages/Pets';
import CadastroPet from '../pages/CadastroPet';
import DetalhesPet from '../pages/DetalhesPet';
import MeusFavoritos from '../pages/MeusFavoritos';
import Adocoes from '../pages/Adocoes';
import { RotaProtegida } from '../components/common/RotaProtegida';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/entrar" element={<Login />} />
      <Route path="/pets" element={<Pets />} />
      <Route
        path="/pets/cadastro"
        element={
          <RotaProtegida tipo="ong">
            <CadastroPet />
          </RotaProtegida>
        }
      />
      <Route
        path="/pets/:id/editar"
        element={
          <RotaProtegida tipo="ong">
            <CadastroPet />
          </RotaProtegida>
        }
      />
      <Route path="/pets/:id" element={<DetalhesPet />} />
      <Route path="/usuarios/cadastro" element={<CadastroUsuario />} />
      <Route
        path="/perfil"
        element={
          <RotaProtegida tipo="usuario">
            <MeuPerfil />
          </RotaProtegida>
        }
      />
      <Route
        path="/adocoes"
        element={
          <RotaProtegida>
            <Adocoes />
          </RotaProtegida>
        }
      />
      <Route
        path="/favoritos"
        element={
          <RotaProtegida tipo="usuario">
            <MeusFavoritos />
          </RotaProtegida>
        }
      />
      <Route path="/ongs/cadastro" element={<CadastroOng />} />
      <Route
        path="/ongs/:id/editar"
        element={
          <RotaProtegida tipo="ong">
            <EditarOng />
          </RotaProtegida>
        }
      />
      <Route path="/ongs/:id" element={<DetalhesOng />} />
      <Route path="/ongs" element={<ListaOngs />} />
    </Routes>
  );
}
