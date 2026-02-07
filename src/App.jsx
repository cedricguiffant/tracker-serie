import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddSeriesPage from './pages/AddSeriesPage';
import SeriesDetailPage from './pages/SeriesDetailPage';
import EditSeriesPage from './pages/EditSeriesPage';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="logo">
          Tracker Serie & Anime
        </Link>
        <nav>
          <Link to="/" className="nav-link">Accueil</Link>
          <Link to="/ajouter" className="nav-link nav-link-primary">+ Ajouter</Link>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ajouter" element={<AddSeriesPage />} />
          <Route path="/serie/:id" element={<SeriesDetailPage />} />
          <Route path="/serie/:id/modifier" element={<EditSeriesPage />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <p>Tracker Serie & Anime &copy; 2026</p>
      </footer>
    </div>
  );
}
