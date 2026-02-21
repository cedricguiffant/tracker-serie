import { Routes, Route, Link, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddSeriesPage from './pages/AddSeriesPage';
import SeriesDetailPage from './pages/SeriesDetailPage';
import EditSeriesPage from './pages/EditSeriesPage';
import DecksPage from './pages/japanese/DecksPage';
import StudyPage from './pages/japanese/StudyPage';
import StatsPage from './pages/japanese/StatsPage';

export default function App() {
  const location = useLocation();
  const isJapanese = location.pathname.startsWith('/japonais');

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="logo">
          {isJapanese ? '🇯🇵 Nihongo SRS' : 'Tracker Serie & Anime'}
        </Link>
        <nav>
          {isJapanese ? (
            <>
              <Link to="/japonais" className="nav-link">Decks</Link>
              <Link to="/japonais/stats" className="nav-link">Stats</Link>
              <Link to="/" className="nav-link">Séries</Link>
            </>
          ) : (
            <>
              <Link to="/" className="nav-link">Accueil</Link>
              <Link to="/japonais" className="nav-link nav-link-jp">🇯🇵 Japonais</Link>
              <Link to="/ajouter" className="nav-link nav-link-primary">+ Ajouter</Link>
            </>
          )}
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ajouter" element={<AddSeriesPage />} />
          <Route path="/serie/:id" element={<SeriesDetailPage />} />
          <Route path="/serie/:id/modifier" element={<EditSeriesPage />} />
          <Route path="/japonais" element={<DecksPage />} />
          <Route path="/japonais/etudier/:deckId" element={<StudyPage />} />
          <Route path="/japonais/stats" element={<StatsPage />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <p>Tracker Serie & Anime &copy; 2026</p>
      </footer>
    </div>
  );
}
