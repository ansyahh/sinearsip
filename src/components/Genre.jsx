import { useEffect, useState } from 'react';
import { fetchTmdb } from '../tmdb';

export function useGenres() {
  const [genres, setGenres] = useState([]);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchTmdb('/genre/movie/list', {}, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setGenres(data.genres);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError(false);
    setAttempt((current) => current + 1);
  }

  return { genres, error, retry };
}

export default function Genre({ selected, onChange }) {
  const { genres } = useGenres();

  return (
    <div className="genre-filter" role="group" aria-label="Filter by genre">
      {[{ id: 0, name: 'All genres' }, ...genres].map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={selected === id} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}
