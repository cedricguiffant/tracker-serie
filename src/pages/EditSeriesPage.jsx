import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSeriesById, updateSeries } from '../services/storage';

export default function EditSeriesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    const data = getSeriesById(id);
    if (!data) {
      navigate('/');
      return;
    }
    setForm({
      title: data.title,
      type: data.type,
      status: data.status,
      rating: data.rating,
      imageUrl: data.imageUrl,
      description: data.description,
    });
  }, [id, navigate]);

  if (!form) return null;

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
    updateSeries(id, { ...form, rating: Number(form.rating) });
    navigate(`/serie/${id}`);
  };

  return (
    <div className="form-page">
      <h1>Modifier : {form.title}</h1>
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
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optionnel)</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Enregistrer
          </button>
          <button type="button" className="btn" onClick={() => navigate(`/serie/${id}`)}>
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
