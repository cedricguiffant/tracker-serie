import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, getDecks, getCardsByDeck } from '../../services/japaneseStorage';
import { getDeckStats } from '../../services/srs';
import { getXpProgress, getStreakCalendar, getTodayReviews, LEVELS } from '../../services/gamification';

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [xpInfo, setXpInfo] = useState(null);
  const [calendar, setCalendar] = useState([]);
  const [globalDeckStats, setGlobalDeckStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const s = getStats();
    setStats(s);
    setXpInfo(getXpProgress(s.totalXp));
    setCalendar(getStreakCalendar(s.dailyReviews));

    // Aggregate deck stats
    const decks = getDecks();
    let totalCards = 0, totalNew = 0, totalLearning = 0, totalMastered = 0;
    for (const deck of decks) {
      const cards = getCardsByDeck(deck.id);
      const ds = getDeckStats(cards);
      totalCards += ds.total;
      totalNew += ds.newCards;
      totalLearning += ds.learning + ds.review;
      totalMastered += ds.mastered;
    }
    setGlobalDeckStats({ totalCards, totalNew, totalLearning, totalMastered });
  }, []);

  if (!stats || !xpInfo) return null;

  const todayReviews = getTodayReviews(stats.dailyReviews);

  return (
    <div className="jp-stats-page">
      <div className="jp-stats-header">
        <h1>Statistiques</h1>
        <button className="btn" onClick={() => navigate('/japonais')}>
          ← Retour aux decks
        </button>
      </div>

      {/* Level Card */}
      <div className="jp-level-card">
        <div className="jp-level-icon">{xpInfo.current.icon}</div>
        <div className="jp-level-info">
          <h2>{xpInfo.current.name}</h2>
          <span className="jp-level-number">Niveau {xpInfo.current.level}</span>
        </div>
        <div className="jp-xp-display">
          <span className="jp-xp-total">{stats.totalXp} XP</span>
        </div>
      </div>

      {/* XP Progress */}
      {xpInfo.next && (
        <div className="jp-xp-progress-section">
          <div className="jp-xp-bar-container">
            <div className="jp-xp-bar">
              <div className="jp-xp-bar-fill" style={{ width: `${xpInfo.progress}%` }} />
            </div>
            <div className="jp-xp-bar-labels">
              <span>{xpInfo.current.icon} Niv. {xpInfo.current.level}</span>
              <span>{xpInfo.xpInLevel} / {xpInfo.xpNeeded} XP</span>
              <span>Niv. {xpInfo.next.level} {xpInfo.next.icon}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="jp-stats-grid">
        <div className="jp-stat-card">
          <div className="jp-stat-card-icon">🔥</div>
          <div className="jp-stat-card-value">{stats.currentStreak}</div>
          <div className="jp-stat-card-label">Jours de suite</div>
          <div className="jp-stat-card-sub">Record : {stats.longestStreak}</div>
        </div>
        <div className="jp-stat-card">
          <div className="jp-stat-card-icon">📝</div>
          <div className="jp-stat-card-value">{todayReviews}</div>
          <div className="jp-stat-card-label">Révisées aujourd'hui</div>
        </div>
        <div className="jp-stat-card">
          <div className="jp-stat-card-icon">📊</div>
          <div className="jp-stat-card-value">{stats.totalCardsReviewed}</div>
          <div className="jp-stat-card-label">Total révisées</div>
        </div>
        <div className="jp-stat-card">
          <div className="jp-stat-card-icon">🎯</div>
          <div className="jp-stat-card-value">{stats.totalSessionsCompleted}</div>
          <div className="jp-stat-card-label">Sessions complétées</div>
        </div>
      </div>

      {/* Card Progress */}
      {globalDeckStats && (
        <div className="jp-card-progress-section">
          <h2>Progression des cartes</h2>
          <div className="jp-progress-overview">
            <div className="jp-progress-bar-stacked">
              {globalDeckStats.totalCards > 0 && (
                <>
                  <div
                    className="jp-progress-segment jp-seg-mastered"
                    style={{ width: `${(globalDeckStats.totalMastered / globalDeckStats.totalCards) * 100}%` }}
                    title={`Maîtrisées: ${globalDeckStats.totalMastered}`}
                  />
                  <div
                    className="jp-progress-segment jp-seg-learning"
                    style={{ width: `${(globalDeckStats.totalLearning / globalDeckStats.totalCards) * 100}%` }}
                    title={`En cours: ${globalDeckStats.totalLearning}`}
                  />
                  <div
                    className="jp-progress-segment jp-seg-new"
                    style={{ width: `${(globalDeckStats.totalNew / globalDeckStats.totalCards) * 100}%` }}
                    title={`Nouvelles: ${globalDeckStats.totalNew}`}
                  />
                </>
              )}
            </div>
            <div className="jp-progress-legend">
              <span className="jp-legend-item"><span className="jp-legend-dot jp-seg-mastered" /> Maîtrisées ({globalDeckStats.totalMastered})</span>
              <span className="jp-legend-item"><span className="jp-legend-dot jp-seg-learning" /> En cours ({globalDeckStats.totalLearning})</span>
              <span className="jp-legend-item"><span className="jp-legend-dot jp-seg-new" /> Nouvelles ({globalDeckStats.totalNew})</span>
            </div>
          </div>
        </div>
      )}

      {/* Activity Calendar */}
      <div className="jp-calendar-section">
        <h2>Activité (30 derniers jours)</h2>
        <div className="jp-calendar-grid">
          {calendar.map((day, i) => (
            <div
              key={i}
              className={`jp-calendar-day ${day.count > 0 ? 'jp-day-active' : ''} ${day.count >= 10 ? 'jp-day-intense' : ''}`}
              title={`${day.date}: ${day.count} cartes`}
            >
              <span className="jp-day-name">{day.dayName}</span>
              <span className="jp-day-count">{day.count || '·'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Levels Overview */}
      <div className="jp-levels-section">
        <h2>Niveaux</h2>
        <div className="jp-levels-list">
          {LEVELS.map(level => (
            <div
              key={level.level}
              className={`jp-level-row ${stats.totalXp >= level.xpRequired ? 'jp-level-unlocked' : 'jp-level-locked'}`}
            >
              <span className="jp-level-row-icon">{level.icon}</span>
              <span className="jp-level-row-name">{level.name}</span>
              <span className="jp-level-row-xp">{level.xpRequired} XP</span>
              {stats.totalXp >= level.xpRequired ? (
                <span className="jp-level-row-check">✓</span>
              ) : (
                <span className="jp-level-row-locked">🔒</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
