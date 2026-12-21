import { useState } from 'react';
import { FiBookmark } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Header from '../components/Header';
import { MovieGrid } from '../components/Movies';

function readWatchlist() {
  const movies = [];
  for (const key of Object.keys(localStorage)) {
    if (!/^\d+$/.test(key)) continue;
    try {
      const movie = JSON.parse(localStorage.getItem(key));
      if (movie && String(movie.id) === key) movies.push(movie);
    } catch {
      // Skip entries that the previous watchlist could not read.
    }
  }
  return movies;
}

export default function Favoritepage() {
  const [movies, setMovies] = useState(readWatchlist);

  return (
    <section className="site-width subpage catalog">
      <Helmet><title>SineArsip | Watchlist</title></Helmet>
      <Header>Your watchlist</Header>
      {movies.length ? (
        <MovieGrid movies={movies} onRemove={(id) => setMovies((saved) => saved.filter((movie) => movie.id !== id))} />
      ) : (
        <div className="empty-state">
          <FiBookmark aria-hidden="true" />
          <h2>No saved movies yet</h2>
          <p>Save a movie to find it here later.</p>
          <Link to="/" className="button button-primary">Explore movies</Link>
        </div>
      )}
    </section>
  );
}
