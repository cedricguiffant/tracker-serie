import { createNewCard } from './srs';
import { createInitialStats } from './gamification';

const DECKS_KEY = 'nihongo-decks';
const CARDS_KEY = 'nihongo-cards';
const STATS_KEY = 'nihongo-stats';

// === Decks ===

export function getDecks() {
  const data = localStorage.getItem(DECKS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveDeck(deck) {
  const decks = getDecks();
  const existing = decks.findIndex(d => d.id === deck.id);
  if (existing >= 0) {
    decks[existing] = deck;
  } else {
    decks.push(deck);
  }
  localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
  return deck;
}

export function deleteDeck(deckId) {
  const decks = getDecks().filter(d => d.id !== deckId);
  localStorage.setItem(DECKS_KEY, JSON.stringify(decks));

  // Also delete associated cards
  const cards = getAllCards().filter(c => c.deckId !== deckId);
  localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
}

export function getDeck(deckId) {
  return getDecks().find(d => d.id === deckId) || null;
}

// === Cards ===

export function getAllCards() {
  const data = localStorage.getItem(CARDS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getCardsByDeck(deckId) {
  return getAllCards().filter(c => c.deckId === deckId);
}

export function saveCards(cards) {
  const allCards = getAllCards();
  const cardMap = new Map(allCards.map(c => [c.id, c]));
  for (const card of cards) {
    cardMap.set(card.id, card);
  }
  localStorage.setItem(CARDS_KEY, JSON.stringify([...cardMap.values()]));
}

export function saveCard(card) {
  saveCards([card]);
}

export function importDeckCards(deck) {
  // Create SRS card entries from imported deck cards
  const srsCards = deck.cards.map(card => createNewCard({
    id: card.id,
    deckId: deck.id,
    front: card.front,
    back: card.back,
    tags: card.tags || [],
  }));
  saveCards(srsCards);

  // Save deck metadata (without the full cards array to save space)
  const deckMeta = {
    id: deck.id,
    name: deck.name,
    cardCount: deck.cardCount,
    importedAt: deck.importedAt,
  };
  saveDeck(deckMeta);

  return srsCards;
}

// === Stats ===

export function getStats() {
  const data = localStorage.getItem(STATS_KEY);
  return data ? JSON.parse(data) : createInitialStats();
}

export function saveStats(stats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}
