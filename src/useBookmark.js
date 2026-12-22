import { useState } from 'react';

export function useBookmark(movie, onRemove) {
  const [bookmarked, setBookmarked] = useState(() => localStorage.getItem(movie.id) !== null);

  function toggleBookmark() {
    if (bookmarked) {
      localStorage.removeItem(movie.id);
      onRemove?.(movie.id);
    } else {
      localStorage.setItem(movie.id, JSON.stringify(movie));
    }
    setBookmarked(!bookmarked);
  }

  return [bookmarked, toggleBookmark];
}
