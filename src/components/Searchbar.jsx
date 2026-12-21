import { useEffect, useRef, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function Searchbar({ query = '' }) {
  const navigate = useNavigate();
  const timeout = useRef();
  const [value, setValue] = useState(query);

  useEffect(() => {
    setValue(query);
    return () => window.clearTimeout(timeout.current);
  }, [query]);

  function search(value, replace = false) {
    const term = value.trim();
    if (term !== query) {
      navigate(term ? '/search/' + encodeURIComponent(term) : '/', { replace });
    }
  }

  function updateSearch(event) {
    const next = event.target.value;
    setValue(next);
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => search(next, Boolean(query && next.trim())), 500);
  }

  return (
    <form
      className="search-form"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        window.clearTimeout(timeout.current);
        search(value);
      }}
    >
      <FiSearch aria-hidden="true" />
      <input
        aria-label="Search movies by title"
        type="search"
        name="movie"
        value={value}
        onChange={updateSearch}
        placeholder="Search by movie title…"
      />
      <button className="button button-primary" type="submit">Search</button>
    </form>
  );
}
