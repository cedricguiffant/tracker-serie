import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addSeries } from '../services/storage';

export default function AddSeriesPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    type: 'anime',
    status: 'en_cours',
    rating: 0,
    imageUrl: '',
    description: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRating = (value) => {
    setForm((prev) => ({ ...prev, rating: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const newSerie = addSeries({
      ...form,
      rating: Number(form.rating),
    });
    navigate(`/serie/${newSerie.id}`);
  };

  return (
    <div className="form-page">
      <h1>Ajouter une série / anime</h1>
      <form onSubmit={handleSubmit} className="serie-form">
        <div className="form-group">
          <label htmlFor="title">Titre *</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="Ex: Attack on Titan, Breaking Bad..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select id="type" name="type" value={form.type} onChange={handleChange}>
              <option value="anime">Anime</option>
              <option value="serie">Série</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="status">Statut</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="en_cours">En cours</option>
              <option value="termine">Terminé</option>
              <option value="en_pause">En pause</option>
              <option value="a_voir">À voir</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Note</label>
          <div className="rating-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-btn ${star <= form.rating ? 'filled' : ''}`}
                onClick={() => handleRating(star)}
              >
                ★
              </button>
            ))}
            {form.rating > 0 && (
              <button
                type="button"
                className="btn btn-small"
                onClick={() => handleRating(0)}
              >
                Effacer
              </button>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="imageUrl">URL de l'image (optionnel)</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={form.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optionnel)</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Un court résumé de la série..."
            rows={4}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Ajouter
          </button>
          <button type="button" className="btn" onClick={() => navigate('/')}>
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
