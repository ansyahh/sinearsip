import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MovieFeed } from '../components/Movies';
import { useGenres } from '../components/Genre';
import Header from '../components/Header';

const latestYear = new Date().getFullYear() + 5;
const releaseYears = Array.from({ length: latestYear - 1873 }, (_, index) => latestYear - index);

export default function Search({ query }) {
  const [params, setParams] = useSearchParams();
  const { genres, error, retry } = useGenres();
  const yearParam = params.get('year');
  const year = /^\d{4}$/.test(yearParam) && releaseYears.includes(Number(yearParam)) ? yearParam : '';
  const genre = /^[1-9]\d*$/.test(params.get('genre')) ? Number(params.get('genre')) : 0;
  const options = useMemo(() => ({
    query,
    include_adult: false,
    ...(year ? { primary_release_year: year } : {}),
  }), [query, year]);

  function changeFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <section className="catalog">
      <Header>Results for “{query}”</Header>
      <div className="search-filters" role="group" aria-label="Filter search results">
        <label>
          Release year
          <select value={year} onChange={(event) => changeFilter('year', event.target.value)}>
            <option value="">Any year</option>
            {releaseYears.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label>
          Genre
          <select
            value={genre || ''}
            onChange={(event) => changeFilter('genre', event.target.value)}
          >
            <option value="">All genres</option>
            {genre > 0 && !genres.some(({ id }) => id === genre) && <option value={genre}>Selected genre</option>}
            {genres.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        {error && <button type="button" className="button button-outline" onClick={retry}>Retry genres</button>}
      </div>
      <MovieFeed
        key={JSON.stringify([query, year, genre])}
        endpoint="/search/movie"
        options={options}
        genre={genre}
        empty={year || genre ? 'No titles match these filters.' : 'No titles match your search.'}
      />
    </section>
  );
}
