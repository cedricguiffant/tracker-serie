import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getSeriesById, addComment, deleteComment, deleteSeries } from '../services/storage';

const STATUS_LABELS = {
  en_cours: 'En cours',
  termine: 'Terminé',
  en_pause: 'En pause',
  a_voir: 'À voir',
};

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function SeriesDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [serie, setSerie] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');

  useEffect(() => {
    const data = getSeriesById(id);
    if (!data) {
      navigate('/');
      return;
    }
    setSerie(data);
  }, [id, navigate]);

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(id, { text: commentText.trim(), author: commentAuthor.trim() || 'Anonyme' });
    setSerie(getSeriesById(id));
    setCommentText('');
  };

  const handleDeleteComment = (commentId) => {
    if (window.confirm('Supprimer ce commentaire ?')) {
      deleteComment(id, commentId);
      setSerie(getSeriesById(id));
    }
  };

  const handleDeleteSeries = () => {
    if (window.confirm('Supprimer cette série et tous ses commentaires ?')) {
      deleteSeries(id);
      navigate('/');
    }
  };

  if (!serie) return null;

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">&larr; Retour à la liste</Link>

      <div className="detail-header">
        {serie.imageUrl && (
          <div className="detail-image">
            <img src={serie.imageUrl} alt={serie.title} />
          </div>
        )}
        <div className="detail-info">
          <h1>{serie.title}</h1>
          <div className="detail-meta">
            <span className={`type-badge type-${serie.type}`}>
              {serie.type === 'anime' ? 'Anime' : 'Série'}
            </span>
            <span className="status-badge-detail">
              {STATUS_LABELS[serie.status]}
            </span>
            {serie.rating > 0 && (
              <span className="detail-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={star <= serie.rating ? 'star filled' : 'star'}>
                    ★
                  </span>
                ))}
              </span>
            )}
          </div>
          {serie.description && <p className="detail-description">{serie.description}</p>}
          <p className="detail-date">Ajouté le {formatDate(serie.createdAt)}</p>
          <div className="detail-actions">
            <Link to={`/serie/${id}/modifier`} className="btn btn-primary">
              Modifier
            </Link>
            <button className="btn btn-danger" onClick={handleDeleteSeries}>
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <section className="comments-section">
        <h2>Commentaires ({serie.comments.length})</h2>

        <form onSubmit={handleAddComment} className="comment-form">
          <div className="form-group">
            <label htmlFor="author">Votre nom</label>
            <input
              id="author"
              type="text"
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder="Anonyme"
            />
          </div>
          <div className="form-group">
            <label htmlFor="comment">Votre avis *</label>
            <textarea
              id="comment"
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Partagez votre avis sur cette série..."
              rows={3}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Poster le commentaire
          </button>
        </form>

        {serie.comments.length === 0 ? (
          <p className="no-comments">Aucun commentaire pour le moment. Soyez le premier !</p>
        ) : (
          <div className="comments-list">
            {[...serie.comments].reverse().map((comment) => (
              <div key={comment.id} className="comment-card">
                <div className="comment-header">
                  <strong className="comment-author">{comment.author}</strong>
                  <span className="comment-date">{formatDate(comment.createdAt)}</span>
                </div>
                <p className="comment-text">{comment.text}</p>
                <button
                  className="btn btn-small btn-danger"
                  onClick={() => handleDeleteComment(comment.id)}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
