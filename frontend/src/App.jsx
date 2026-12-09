import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AppRoutes } from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { FavoritosProvider } from './contexts/FavoritosContext';

export default function App() {
  return (
    <AuthProvider>
      <FavoritosProvider>
        <div className="app">
          <Header />
          <main>
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </FavoritosProvider>
    </AuthProvider>
  );
}
