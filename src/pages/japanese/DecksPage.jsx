import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseApkgFile } from '../../services/ankiParser';
import { getDecks, importDeckCards, deleteDeck, getCardsByDeck } from '../../services/japaneseStorage';
import { getCardsToReview, getDeckStats } from '../../services/srs';

export default function DecksPage() {
  const [decks, setDecks] = useState([]);
  const [deckStats, setDeckStats] = useState({});
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState(null);
  const [importSuccess, setImportSuccess] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadDecks();
  }, []);

  function loadDecks() {
    const allDecks = getDecks();
    setDecks(allDecks);

    const stats = {};
    for (const deck of allDecks) {
      const cards = getCardsByDeck(deck.id);
      const toReview = getCardsToReview(cards);
      const deckStat = getDeckStats(cards);
      stats[deck.id] = { ...deckStat, toReview: toReview.length };
    }
    setDeckStats(stats);
  }

  async function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    setImportError(null);
    setImportSuccess(null);

    try {
      const result = await parseApkgFile(file);

      if (!result.decks || result.decks.length === 0) {
        throw new Error('Aucun deck trouvé dans le fichier');
      }

      let totalCards = 0;
      for (const deck of result.decks) {
        importDeckCards(deck);
        totalCards += deck.cardCount;
      }

      setImportSuccess(`${result.decks.length} deck(s) importé(s) avec ${totalCards} cartes`);
      loadDecks();
    } catch (err) {
      setImportError(err.message || 'Erreur lors de l\'importation');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleDelete(deckId, deckName) {
    if (confirm(`Supprimer le deck "${deckName}" et toutes ses cartes ?`)) {
      deleteDeck(deckId);
      loadDecks();
    }
  }

  function handlePlay(deckId) {
    navigate(`/japonais/etudier/${deckId}`);
  }

  return (
    <div className="jp-decks-page">
      <div className="jp-decks-header">
        <div>
          <h1>Mes Decks</h1>
          <p className="subtitle">Importez vos decks Anki et commencez à apprendre</p>
        </div>
        <div className="jp-import-area">
          <input
            ref={fileInputRef}
            type="file"
            accept=".apkg"
            onChange={handleImport}
            style={{ display: 'none' }}
            id="apkg-input"
          />
          <button
            className="btn btn-primary btn-import"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          >
            {importing ? '⏳ Importation...' : '📥 Importer un deck .apkg'}
          </button>
        </div>
      </div>

      {importError && (
        <div className="jp-alert jp-alert-error">
          ❌ {importError}
        </div>
      )}
      {importSuccess && (
        <div className="jp-alert jp-alert-success">
          ✅ {importSuccess}
        </div>
      )}

      {decks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h2>Aucun deck importé</h2>
          <p>Importez un fichier .apkg depuis Anki pour commencer à étudier le japonais</p>
          <button
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            📥 Importer mon premier deck
          </button>
        </div>
      ) : (
        <div className="jp-decks-grid">
          {decks.map(deck => {
            const stats = deckStats[deck.id] || {};
            return (
              <div key={deck.id} className="jp-deck-card">
                <div className="jp-deck-info">
                  <h3 className="jp-deck-name">{deck.name}</h3>
                  <div className="jp-deck-meta">
                    <span>{deck.cardCount} cartes</span>
                    <span className="jp-dot">·</span>
                    <span>Importé le {new Date(deck.importedAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="jp-deck-stats">
                    <div className="jp-stat-item jp-stat-new">
                      <span className="jp-stat-num">{stats.newCards || 0}</span>
                      <span className="jp-stat-label">Nouvelles</span>
                    </div>
                    <div className="jp-stat-item jp-stat-review">
                      <span className="jp-stat-num">{stats.review || 0}</span>
                      <span className="jp-stat-label">À revoir</span>
                    </div>
                    <div className="jp-stat-item jp-stat-learning">
                      <span className="jp-stat-num">{stats.learning || 0}</span>
                      <span className="jp-stat-label">En cours</span>
                    </div>
                    <div className="jp-stat-item jp-stat-mastered">
                      <span className="jp-stat-num">{stats.mastered || 0}</span>
                      <span className="jp-stat-label">Maîtrisées</span>
                    </div>
                  </div>
                </div>
                <div className="jp-deck-actions">
                  <button
                    className="btn btn-play"
                    onClick={() => handlePlay(deck.id)}
                    disabled={!stats.toReview && !stats.newCards}
                  >
                    ▶ Jouer
                    {(stats.toReview > 0 || stats.newCards > 0) && (
                      <span className="jp-review-badge">
                        {(stats.toReview || 0) + (stats.newCards || 0)}
                      </span>
                    )}
                  </button>
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => handleDelete(deck.id, deck.name)}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
