import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import Searchbar from './Searchbar';
import { fetchTmdb, movieImage } from '../tmdb';
import fallback from '../assets/images/searchbg.jpg';

function movieTitle(movie) {
  return movie.title || movie.name;
}

export default function TrendingHero({ query }) {
  const [movies, setMovies] = useState([]);
  const [{ active, previous, direction }, setSlide] = useState({ active: 0, previous: null, direction: 1 });
  const swipeStart = useRef(null);
  const featured = movies[active];
  const previousArt = movieImage(movies[previous]?.backdrop_path, 'w1280');
  const featuredArt = movieImage(featured?.backdrop_path, 'w1280');
  const canSlide = !query && movies.length > 1;

  useEffect(() => {
    if (query) return;
    const controller = new AbortController();
    fetchTmdb('/trending/movie/day', {}, controller.signal)
      .then(({ results }) => {
        if (controller.signal.aborted) return;
        const withArt = results.filter((movie) => movie.backdrop_path && movieTitle(movie));
        const unique = [...new Map(withArt.map((movie) => [movie.id, movie])).values()];
        setMovies(unique.slice(0, 6));
        setSlide({ active: 0, previous: null, direction: 1 });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [query]);

  useEffect(() => {
    if (!canSlide) return;
    const timer = window.setTimeout(() => {
      setSlide((slide) => ({
        active: (slide.active + 1) % movies.length,
        previous: slide.active,
        direction: 1,
      }));
    }, 20000);
    return () => window.clearTimeout(timer);
  }, [active, canSlide, movies.length]);

  function select(index) {
    if (!canSlide) return;
    const next = (index + movies.length) % movies.length;
    if (next !== active) {
      setSlide({ active: next, previous: active, direction: index < active ? -1 : 1 });
    }
  }

  function startSwipe(event) {
    if (!canSlide || event.touches.length !== 1 || event.target.closest('a, button, input, form')) {
      swipeStart.current = null;
      return;
    }
    swipeStart.current = event.touches[0];
  }

  function finishSwipe(event) {
    const start = swipeStart.current;
    swipeStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) select(active + (dx < 0 ? 1 : -1));
  }

  return (
    <section
      className={query ? 'discover-hero discover-hero-compact' : 'discover-hero'}
      aria-label={query ? 'Movie search' : 'Trending movie spotlight'}
      onTouchStart={startSwipe}
      onTouchEnd={finishSwipe}
      onTouchCancel={() => { swipeStart.current = null; }}
    >
      {!query && (
        <div className="hero-art" aria-hidden="true">
          <div
            key={active}
            className={previous === null ? 'hero-slides' : 'hero-slides hero-slides-moving'}
            style={{
              '--slide-offset': direction > 0 ? '100%' : '-100%',
              '--hero-underlay': 'url("' + (previousArt || featuredArt || fallback) + '")',
              '--hero-fallback': 'url("' + fallback + '")',
            }}
          >
            {previous !== null && (
              <div className="hero-slide hero-slide-previous">
                <img src={previousArt || fallback} alt="" draggable={false} />
              </div>
            )}
            <div className="hero-slide hero-slide-current">
              <img
                src={featuredArt || fallback}
                alt=""
                fetchpriority={previous === null ? 'high' : undefined}
                draggable={false}
                onError={(event) => {
                  if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback;
                }}
              />
            </div>
          </div>
        </div>
      )}
      <div className="hero-content">
        {!query && (
          <div className="hero-feature" aria-live="off">
            {featured ? (
              <>
                <p className="hero-kicker">Trending today{featured.release_date ? ' · ' + featured.release_date.slice(0, 4) : ''}</p>
                <h1>{movieTitle(featured)}</h1>
                <Link className="button hero-detail" to={'/moviedetail/' + featured.id}>
                  Movie details <FiArrowUpRight aria-hidden="true" />
                </Link>
              </>
            ) : (
              <h1>Find your next<br />favorite <em>film.</em></h1>
            )}
          </div>
        )}
        <Searchbar query={query} />
      </div>
      {canSlide && (
        <div className="hero-controls" role="group" aria-label="Choose a trending movie">
          <div className="hero-dots">
            {movies.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                aria-label={'Show ' + movieTitle(movie)}
                aria-pressed={index === active}
                onClick={() => select(index)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
