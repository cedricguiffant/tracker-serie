const STORAGE_KEY = 'tracker-serie-data';

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupt data
  }
  return { series: [] };
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getAllSeries() {
  return loadData().series;
}

export function getSeriesById(id) {
  return loadData().series.find((s) => s.id === id) || null;
}

export function addSeries(serie) {
  const data = loadData();
  const newSerie = {
    id: crypto.randomUUID(),
    title: serie.title,
    type: serie.type, // "anime" | "serie"
    status: serie.status, // "en_cours" | "termine" | "en_pause" | "a_voir"
    rating: serie.rating || 0,
    imageUrl: serie.imageUrl || '',
    description: serie.description || '',
    comments: [],
    createdAt: new Date().toISOString(),
  };
  data.series.unshift(newSerie);
  saveData(data);
  return newSerie;
}

export function updateSeries(id, updates) {
  const data = loadData();
  const index = data.series.findIndex((s) => s.id === id);
  if (index === -1) return null;
  data.series[index] = { ...data.series[index], ...updates };
  saveData(data);
  return data.series[index];
}

export function deleteSeries(id) {
  const data = loadData();
  data.series = data.series.filter((s) => s.id !== id);
  saveData(data);
}

export function addComment(seriesId, comment) {
  const data = loadData();
  const serie = data.series.find((s) => s.id === seriesId);
  if (!serie) return null;
  const newComment = {
    id: crypto.randomUUID(),
    text: comment.text,
    author: comment.author || 'Anonyme',
    createdAt: new Date().toISOString(),
  };
  serie.comments.push(newComment);
  saveData(data);
  return newComment;
}

export function deleteComment(seriesId, commentId) {
  const data = loadData();
  const serie = data.series.find((s) => s.id === seriesId);
  if (!serie) return;
  serie.comments = serie.comments.filter((c) => c.id !== commentId);
  saveData(data);
}
