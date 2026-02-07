import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllSeries, deleteSeries } from '../services/storage';

const STATUS_LABELS = {
  en_cours: 'En cours',
  termine: 'Terminé',
  en_pause: 'En pause',
  a_voir: 'À voir',
};

const STATUS_COLORS = {
  en_cours: '#22c55e',
  termine: '#3b82f6',
  en_pause: '#f59e0b',
  a_voir: '#a855f7',
};

function StarRating({ rating }) {
  return (
    <span className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? 'star filled' : 'star'}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function HomePage() {
  const [series, setSeries] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSeries(getAllSeries());
  }, []);

  const handleDelete = (id) => {
    if (window.confirm('Supprimer cette série ?')) {
      deleteSeries(id);
      setSeries(getAllSeries());
    }
  };

  const filtered = series.filter((s) => {
    const matchType = filter === 'all' || s.type === filter;
    const matchSearch =
      search === '' || s.title.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="home-page">
      <div className="home-header">
        <h1>Mes Séries & Anime</h1>
        <p className="subtitle">{series.length} titre{series.length !== 1 ? 's' : ''} dans votre liste</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Rechercher un titre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-buttons">
          {[
            ['all', 'Tout'],
            ['anime', 'Anime'],
            ['serie', 'Séries'],
          ].map(([value, label]) => (
            <button
              key={value}
              className={`filter-btn ${filter === value ? 'active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {series.length === 0 ? (
            <>
              <p className="empty-icon">📺</p>
              <p>Aucune série ajoutée pour le moment.</p>
              <Link to="/ajouter" className="btn btn-primary">
                Ajouter ma première série
              </Link>
            </>
          ) : (
            <p>Aucun résultat pour cette recherche.</p>
          )}
        </div>
      ) : (
        <div className="series-grid">
          {filtered.map((serie) => (
            <div key={serie.id} className="series-card">
              <div
                className="card-image"
                style={{
                  backgroundImage: serie.imageUrl
                    ? `url(${serie.imageUrl})`
                    : 'none',
                }}
              >
                {!serie.imageUrl && (
                  <span className="card-image-placeholder">
                    {serie.type === 'anime' ? '🎌' : '🎬'}
                  </span>
                )}
                <span
                  className="card-type-badge"
                  style={{ backgroundColor: serie.type === 'anime' ? '#ef4444' : '#6366f1' }}
                >
                  {serie.type === 'anime' ? 'Anime' : 'Série'}
                </span>
              </div>
              <div className="card-body">
                <h3 className="card-title">
                  <Link to={`/serie/${serie.id}`}>{serie.title}</Link>
                </h3>
                <div className="card-meta">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: STATUS_COLORS[serie.status] }}
                  >
                    {STATUS_LABELS[serie.status]}
                  </span>
                  <StarRating rating={serie.rating} />
                </div>
                {serie.description && (
                  <p className="card-description">
                    {serie.description.length > 100
                      ? serie.description.slice(0, 100) + '...'
                      : serie.description}
                  </p>
                )}
                <div className="card-footer">
                  <span className="comment-count">
                    💬 {serie.comments.length} commentaire{serie.comments.length !== 1 ? 's' : ''}
                  </span>
                  <div className="card-actions">
                    <Link to={`/serie/${serie.id}`} className="btn btn-small">
                      Voir
                    </Link>
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(serie.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
