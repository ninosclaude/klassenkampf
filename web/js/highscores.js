// Lokale Arcade-Highscore-Verwaltung (Top 10) mit robustem localStorage-Fallback
// - Versionierter Storage-Key: 'klassenkampf_highscores_v1'
// - Liste startet 100 % LEER (keine Seed-/Demo-Einträge!)
// - Speichert auch lastInitials für Wiederholungs-Spieler auf demselben iPad (Fallback: 'AAA')
// - Try/Catch gegen Private Mode, QuotaExceeded & kaputtes JSON (fällt sauber auf Sitzungs-Speicher zurück)

export const HIGHSCORE_STORAGE_KEY = 'klassenkampf_highscores_v1';
export const MAX_HIGHSCORES = 10;
export const ARCADE_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789 ';

let _sessionState = null;

function _getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Private Mode / SecurityError
  }
  return null;
}

export function sanitizeInitials(raw) {
  const up = String(raw || 'AAA').toUpperCase();
  let out = '';
  for (let i = 0; i < 3; i++) {
    const ch = up[i] || ' ';
    out += ARCADE_CHARSET.includes(ch) ? ch : 'A';
  }
  return out.trim().length === 0 ? 'AAA' : out;
}

export function formatPartyDate(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}`;
}

function _normalizeEntry(raw, fallbackIdx = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const score = Math.max(0, Math.floor(Number(raw.score) || 0));
  if (score <= 0) return null;
  const initials = sanitizeInitials(raw.initials);
  const mode = raw.mode === 'T' ? 'T' : 'E';
  const tag = String(raw.tag || raw.progress || (mode === 'T' ? 'TURNIER' : 'EINZEL'))
    .toUpperCase()
    .slice(0, 13);
  const portraitKey = typeof raw.portraitKey === 'string' && raw.portraitKey.length > 0
    ? raw.portraitKey
    : 'miet_hai';
  const date = String(raw.date || formatPartyDate()).slice(0, 5);
  const id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : `hs-${score}-${fallbackIdx}`;
  return {
    id,
    initials,
    score,
    mode,
    tag,
    portraitKey,
    won: Boolean(raw.won),
    date,
  };
}

function _sortAndTrim(list) {
  return [...list]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_HIGHSCORES);
}

function _loadState() {
  if (_sessionState !== null) return _sessionState;
  const storage = _getStorage();
  if (!storage) {
    _sessionState = { lastInitials: 'AAA', entries: [] };
    return _sessionState;
  }
  try {
    const raw = storage.getItem(HIGHSCORE_STORAGE_KEY);
    if (!raw) {
      _sessionState = { lastInitials: 'AAA', entries: [] };
      return _sessionState;
    }
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.entries) ? parsed.entries : []);
    const clean = [];
    arr.forEach((item, idx) => {
      const norm = _normalizeEntry(item, idx);
      if (norm) clean.push(norm);
    });
    const lastInitials = typeof parsed?.lastInitials === 'string'
      ? sanitizeInitials(parsed.lastInitials)
      : 'AAA';
    _sessionState = { lastInitials, entries: _sortAndTrim(clean) };
  } catch {
    _sessionState = { lastInitials: 'AAA', entries: [] };
  }
  return _sessionState;
}

function _saveState(state) {
  _sessionState = {
    lastInitials: sanitizeInitials(state.lastInitials),
    entries: _sortAndTrim(state.entries),
  };
  const storage = _getStorage();
  if (!storage) return false;
  try {
    storage.setItem(
      HIGHSCORE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        lastInitials: _sessionState.lastInitials,
        entries: _sessionState.entries,
      })
    );
    return true;
  } catch {
    // Private Mode / QuotaExceeded -> bleibt sauber im Sitzungs-Speicher
    return false;
  }
}

export function loadHighscores() {
  return _loadState().entries.map((e) => ({ ...e }));
}

export function getLastInitials() {
  return _loadState().lastInitials;
}

export function qualifiesForHighscore(score) {
  const val = Math.max(0, Math.floor(Number(score) || 0));
  if (val <= 0) return false;
  const list = _loadState().entries;
  if (list.length < MAX_HIGHSCORES) return true;
  return val > list[list.length - 1].score;
}

export function previewRankForScore(score) {
  const val = Math.max(0, Math.floor(Number(score) || 0));
  const list = _loadState().entries;
  let rank = 1;
  for (const item of list) {
    if (val > item.score) break;
    rank++;
  }
  return Math.min(MAX_HIGHSCORES, rank);
}

export function addHighscore({ initials, score, mode = 'E', tag = 'EINZEL', portraitKey = 'miet_hai', won = false, date = null }) {
  const val = Math.max(0, Math.floor(Number(score) || 0));
  const safeInit = sanitizeInitials(initials);
  const entry = _normalizeEntry({
    id: `hs-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    initials: safeInit,
    score: val,
    mode,
    tag,
    portraitKey,
    won,
    date: date || formatPartyDate(),
  });
  if (!entry) return null;

  const state = _loadState();
  const nextEntries = _sortAndTrim([...state.entries, entry]);
  _saveState({ lastInitials: safeInit, entries: nextEntries });
  const rank = nextEntries.findIndex((e) => e.id === entry.id) + 1;
  return { rank, entry, entries: nextEntries.map((e) => ({ ...e })) };
}

export function clearHighscores() {
  _sessionState = { lastInitials: 'AAA', entries: [] };
  const storage = _getStorage();
  if (!storage) return;
  try {
    storage.removeItem(HIGHSCORE_STORAGE_KEY);
  } catch {
    // Ignorieren im Private Mode
  }
}

export function resetHighscoreCacheForTests() {
  _sessionState = null;
}
