import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'thoth:favorites';
const listeners = new Set();

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

let favorites = read();

function emit(next) {
  favorites = next;
  listeners.forEach((listener) => listener());
}

function toggleFavorite(gameID) {
  const id = String(gameID);
  const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [id, ...favorites];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Armazenamento indisponível (modo privado, cota cheia): mantém só em memória.
  }
  emit(next);
}

function subscribe(listener) {
  listeners.add(listener);
  // Sincroniza entre abas abertas.
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) emit(read());
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, () => favorites);
  return {
    favorites: list,
    isFavorite: (gameID) => list.includes(String(gameID)),
    toggleFavorite,
  };
}
