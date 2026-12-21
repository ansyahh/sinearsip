import { useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { fetchTmdb } from '../tmdb';
import Genre from './Genre';
import Header from './Header';
import Moviecard from './Moviecard';

const noOptions = {};
const maxPages = 500;
const pagesPerGenreCheck = 3;

async function fetchMoviePage(endpoint, options, firstPage, genre, signal) {
  const lastPage = Math.min(firstPage + pagesPerGenreCheck - 1, maxPages);
  for (let page = firstPage; page <= lastPage; page += 1) {
    const { results, total_pages } = await fetchTmdb(endpoint, { ...options, page }, signal);
    const movies = genre ? results.filter((movie) => movie.genre_ids?.includes(genre)) : results;
    const total = Math.min(total_pages, maxPages);
    if (!genre || movies.length || page >= total || page === lastPage) {
      return { page, total, movies };
    }
  }
}

export function MovieGrid({ movies, onRemove }) {
  return (
    <div className="movie-grid">
      {movies.map((movie) => <Moviecard key={movie.id} movie={movie} onRemove={onRemove} />)}
    </div>
  );
}

export function MovieFeed({ endpoint, options = noOptions, genre = 0, empty = 'No movies found.' }) {
  const [requestedPage, setRequestedPage] = useState(1);
  const [loaded, setLoaded] = useState({ page: 0, total: 0, movies: [] });
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    fetchMoviePage(endpoint, options, requestedPage, genre, controller.signal)
      .then(({ page, total, movies: resultMovies }) => {
        if (controller.signal.aborted) return;
        setLoaded((previous) => {
          const movies = new Map(previous.movies.map((movie) => [movie.id, movie]));
          for (const movie of resultMovies) movies.set(movie.id, movie);
          return { page, total, movies: Array.from(movies.values()) };
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [endpoint, options, requestedPage, genre, retry]);

  const busy = !error && requestedPage > loaded.page;
  const hasMore = loaded.page < loaded.total;

  function loadMore() {
    if (!busy && !error && hasMore) setRequestedPage(loaded.page + 1);
  }

  return (
    <div className="movie-feed">
      {loaded.movies.length > 0 && (
        <InfiniteScroll
          className="movie-scroll"
          dataLength={loaded.movies.length}
          hasMore={hasMore && !error}
          next={loadMore}
          loader={null}
          style={{ overflow: 'visible' }}
        >
          <MovieGrid movies={loaded.movies} />
        </InfiniteScroll>
      )}
      {busy && <p className="catalog-status" role="status">Loading movies…</p>}
      {error && (
        <div className="catalog-status" role="status">
          <p>Movies couldn’t load.</p>
          <button className="button button-outline" type="button" onClick={() => setRetry(retry + 1)}>Try again</button>
        </div>
      )}
      {!busy && !error && !hasMore && loaded.movies.length === 0 && <p className="catalog-status">{empty}</p>}
      {!busy && !error && hasMore && (
        <div className="catalog-status">
          {loaded.movies.length === 0 && <p>No matches on the pages checked so far.</p>}
          <button className="button button-outline" type="button" onClick={loadMore}>
            {loaded.movies.length > 0 ? 'Load more' : 'Check more results'}
          </button>
        </div>
      )}
    </div>
  );
}

function GenreFeed({ genre }) {
  const [options] = useState(() => ({
    with_origin_country: 'US',
    ...(genre ? { with_genres: genre } : {}),
  }));
  return <MovieFeed endpoint="/discover/movie" options={options} />;
}

export default function Movies() {
  const [genre, setGenre] = useState(0);

  return (
    <section className="catalog" aria-label="Movie catalog">
      <Header as="h2">Explore movies</Header>
      <Genre selected={genre} onChange={setGenre} />
      <GenreFeed key={genre} genre={genre} />
    </section>
  );
}
