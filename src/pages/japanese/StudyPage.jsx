import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDeck, getCardsByDeck, saveCard, getStats, saveStats } from '../../services/japaneseStorage';
import { getCardsToReview, reviewCard, QUALITY_LABELS } from '../../services/srs';
import { updateStreak, completeSession, getPointsForQuality, getLevel, getXpProgress } from '../../services/gamification';

export default function StudyPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionResults, setSessionResults] = useState([]);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionReport, setSessionReport] = useState(null);
  const [levelUp, setLevelUp] = useState(null);

  useEffect(() => {
    const d = getDeck(deckId);
    if (!d) {
      navigate('/japonais');
      return;
    }
    setDeck(d);

    const allCards = getCardsByDeck(deckId);
    const reviewable = getCardsToReview(allCards);

    // Mix: up to 10 new cards + all review cards, max 50 total
    const newCards = allCards.filter(c => c.repetitions === 0).slice(0, 10);
    const dueCards = reviewable.filter(c => c.repetitions > 0);
    const combined = [...dueCards, ...newCards.filter(c => !dueCards.find(d => d.id === c.id))];

    // Shuffle
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }

    setCards(combined.slice(0, 50));
  }, [deckId, navigate]);

  const currentCard = cards[currentIndex];

  const handleReveal = useCallback(() => {
    setShowAnswer(true);
  }, []);

  const handleRate = useCallback((quality) => {
    if (!currentCard) return;

    const updated = reviewCard(currentCard, quality);
    saveCard(updated);

    const newResults = [...sessionResults, {
      cardId: currentCard.id,
      quality,
      front: currentCard.front,
    }];
    setSessionResults(newResults);

    if (currentIndex + 1 >= cards.length) {
      // Session complete
      finishSession(newResults);
    } else {
      setCurrentIndex(prev => prev + 1);
      setShowAnswer(false);
    }
  }, [currentCard, currentIndex, cards.length, sessionResults]);

  function finishSession(results) {
    let stats = getStats();
    const levelBefore = getLevel(stats.totalXp);

    // Update streak
    stats = updateStreak(stats);

    // Complete session and calculate points
    const { stats: updatedStats, pointsEarned, accuracy } = completeSession(stats, results);

    const levelAfter = getLevel(updatedStats.totalXp);

    saveStats(updatedStats);

    setSessionReport({
      totalCards: results.length,
      pointsEarned,
      accuracy: Math.round(accuracy * 100),
      streakBonus: stats.streakBonus || 0,
      streakMessage: stats.streakMessage,
      currentStreak: updatedStats.currentStreak,
    });

    if (levelAfter.level > levelBefore.level) {
      setLevelUp(levelAfter);
    }

    setSessionComplete(true);
  }

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e) {
      if (sessionComplete) return;

      if (!showAnswer && e.code === 'Space') {
        e.preventDefault();
        handleReveal();
      } else if (showAnswer) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5 };
        if (keyMap[e.key] !== undefined) {
          handleRate(keyMap[e.key]);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAnswer, sessionComplete, handleReveal, handleRate]);

  if (!deck) return null;

  if (cards.length === 0) {
    return (
      <div className="jp-study-page">
        <div className="jp-study-empty">
          <div className="empty-icon">🎉</div>
          <h2>Aucune carte à réviser</h2>
          <p>Toutes les cartes de ce deck sont à jour. Revenez plus tard !</p>
          <button className="btn btn-primary" onClick={() => navigate('/japonais')}>
            Retour aux decks
          </button>
        </div>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="jp-study-page">
        <div className="jp-session-complete">
          {levelUp && (
            <div className="jp-level-up">
              <div className="jp-level-up-icon">{levelUp.icon}</div>
              <h2>Niveau supérieur !</h2>
              <p>Vous êtes maintenant <strong>{levelUp.name}</strong> (Niveau {levelUp.level})</p>
            </div>
          )}

          <div className="jp-session-report">
            <h2>Session terminée !</h2>

            <div className="jp-report-stats">
              <div className="jp-report-stat">
                <span className="jp-report-num">{sessionReport.totalCards}</span>
                <span className="jp-report-label">Cartes révisées</span>
              </div>
              <div className="jp-report-stat">
                <span className="jp-report-num jp-points">+{sessionReport.pointsEarned}</span>
                <span className="jp-report-label">Points gagnés</span>
              </div>
              <div className="jp-report-stat">
                <span className="jp-report-num">{sessionReport.accuracy}%</span>
                <span className="jp-report-label">Précision</span>
              </div>
            </div>

            {sessionReport.currentStreak > 1 && (
              <div className="jp-streak-display">
                🔥 {sessionReport.currentStreak} jours de suite
                {sessionReport.streakMessage && (
                  <div className="jp-streak-bonus">
                    {sessionReport.streakMessage} +{sessionReport.streakBonus} XP bonus
                  </div>
                )}
              </div>
            )}

            <div className="jp-report-breakdown">
              <h3>Détails</h3>
              {sessionResults.map((r, i) => (
                <div key={i} className="jp-report-row">
                  <span className="jp-report-front">{r.front}</span>
                  <span
                    className="jp-report-quality"
                    style={{ color: QUALITY_LABELS[r.quality].color }}
                  >
                    {QUALITY_LABELS[r.quality].emoji} {QUALITY_LABELS[r.quality].label}
                    <span className="jp-report-pts">+{getPointsForQuality(r.quality)}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="jp-report-actions">
              <button className="btn btn-primary" onClick={() => navigate('/japonais')}>
                Retour aux decks
              </button>
              <button className="btn" onClick={() => navigate('/japonais/stats')}>
                Voir mes stats
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.round(((currentIndex) / cards.length) * 100);

  return (
    <div className="jp-study-page">
      <div className="jp-study-header">
        <button className="btn btn-small" onClick={() => navigate('/japonais')}>
          ← Retour
        </button>
        <h2>{deck.name}</h2>
        <span className="jp-study-counter">{currentIndex + 1} / {cards.length}</span>
      </div>

      <div className="jp-progress-bar">
        <div className="jp-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="jp-flashcard" onClick={!showAnswer ? handleReveal : undefined}>
        <div className="jp-flashcard-front">
          <span className="jp-card-label">Question</span>
          <div className="jp-card-content jp-card-japanese">
            {currentCard.front}
          </div>
        </div>

        {showAnswer && (
          <div className="jp-flashcard-back">
            <span className="jp-card-label">Réponse</span>
            <div className="jp-card-content">
              {currentCard.back}
            </div>
          </div>
        )}

        {!showAnswer && (
          <div className="jp-reveal-hint">
            Cliquez ou appuyez sur Espace pour révéler la réponse
          </div>
        )}
      </div>

      {showAnswer && (
        <div className="jp-rating-buttons">
          <p className="jp-rating-prompt">Comment avez-vous répondu ?</p>
          <div className="jp-rating-grid">
            {Object.entries(QUALITY_LABELS).map(([q, info]) => (
              <button
                key={q}
                className="jp-rate-btn"
                style={{ '--rate-color': info.color }}
                onClick={() => handleRate(Number(q))}
              >
                <span className="jp-rate-emoji">{info.emoji}</span>
                <span className="jp-rate-label">{info.label}</span>
                <span className="jp-rate-points">+{info.points} pts</span>
                <span className="jp-rate-key">{Number(q) + 1}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
