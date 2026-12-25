import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowDownRight, FiArrowLeft, FiBookmark, FiPlay, FiUser } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import { Helmet } from 'react-helmet';
import { fetchTmdb, movieImage } from '../tmdb';
import { useBookmark } from '../useBookmark';
import { getMovieSource } from '../movies';
import MovieTrailer from './MovieTrailer';
import WatchProviders from './WatchProviders';
import noImage from '../assets/images/no-image.jpg';

const creditJobs = ['Director', 'Screenplay', 'Writer', 'Story', 'Characters'];
const dateFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

function featuredCrew(crew) {
  const people = new Map();

  for (const job of creditJobs) {
    for (const person of crew) {
      if (person.job !== job) continue;
      const credit = people.get(person.id) ?? { id: person.id, name: person.name, jobs: [] };
      if (!credit.jobs.includes(job)) credit.jobs.push(job);
      people.set(person.id, credit);
    }
  }

  return [...people.values()].slice(0, 6);
}

function formatRuntime(minutes) {
  if (!(minutes > 0)) return '';
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return [hours && hours + 'h', remainder && remainder + 'm'].filter(Boolean).join(' ');
}

function MovieSummary({ movie, crew, onPlayTrailer }) {
  const [bookmarked, toggleBookmark] = useBookmark(movie);
  const canPlay = Boolean(getMovieSource(movie.id));
  const poster = movieImage(movie.poster_path);
  const backdrop = movieImage(movie.backdrop_path, 'w1280') || poster;
  const releaseDate = new Date(movie.release_date);
  const releaseLabel = movie.release_date && !Number.isNaN(releaseDate.getTime()) ? dateFormatter.format(releaseDate) : '';
  const runtime = formatRuntime(movie.runtime);
  const credits = featuredCrew(crew);
  const rating = movie.vote_average;

  return (
    <div className="detail-card movie-detail-card">
      {backdrop && (
        <>
          <img
            className="movie-detail-backdrop"
            src={backdrop}
            alt=""
            onError={(event) => {
              if (poster && event.currentTarget.src !== poster) event.currentTarget.src = poster;
              else event.currentTarget.style.visibility = 'hidden';
            }}
          />
          <span className="movie-detail-shade" aria-hidden="true" />
        </>
      )}
      <figure className="detail-poster-panel">
        <img
          className="detail-poster"
          src={poster || noImage}
          alt=""
          onError={(event) => {
            if (!event.currentTarget.src.endsWith(noImage)) event.currentTarget.src = noImage;
          }}
        />
        {canPlay ? (
          <Link className="detail-watch-link" to={'/player/' + movie.id}>
            Watch movie <FiPlay aria-hidden="true" />
          </Link>
        ) : (
          <a className="detail-watch-link" href="#watch-heading">
            Where to watch <FiArrowDownRight aria-hidden="true" />
          </a>
        )}
      </figure>

      <div className="movie-detail-content">
        <h1 className="section-title">
          {movie.title}
          {releaseLabel && <span className="detail-year"> ({movie.release_date.slice(0, 4)})</span>}
        </h1>
        <div className="detail-meta">
          {releaseLabel && <time dateTime={movie.release_date}>{releaseLabel}</time>}
          {runtime && <span>{runtime}</span>}
        </div>
        {movie.genres?.length > 0 && (
          <ul className="detail-genres" aria-label="Genres">
            {movie.genres.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
        )}

        <div className="detail-actions">
          {rating > 0 && (
            <div className="detail-score" aria-label={'TMDB score ' + rating.toFixed(1) + ' out of 10'}>
              <AiFillStar aria-hidden="true" />
              <div><strong>{rating.toFixed(1)}</strong><span>TMDB score</span></div>
            </div>
          )}
          <a className="button button-primary" href="#movie-trailer" onClick={onPlayTrailer}>
            <FiPlay aria-hidden="true" /> Play trailer
          </a>
          <button className="button button-outline detail-save" type="button" aria-pressed={bookmarked} onClick={toggleBookmark}>
            <FiBookmark aria-hidden="true" /> {bookmarked ? 'Saved' : 'Watchlist'}
          </button>
        </div>

        {movie.tagline && <p className="detail-tagline">{movie.tagline}</p>}
        {movie.overview && (
          <div className="detail-overview">
            <h2>Overview</h2>
            <p>{movie.overview}</p>
          </div>
        )}
        {credits.length > 0 && (
          <ul className="detail-crew" aria-label="Selected crew">
            {credits.map(({ id, name, jobs }) => (
              <li key={id}><strong>{name}</strong><span>{jobs.join(' · ')}</span></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function Detail() {
  const { id } = useParams();
  return <MovieDetail key={id} id={id} />;
}

function MovieDetail({ id }) {
  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [error, setError] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    window.scrollTo(0, 0);
    const moviePath = '/movie/' + encodeURIComponent(id);

    fetchTmdb(moviePath, {}, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMovie(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    fetchTmdb(moviePath + '/credits', {}, controller.signal)
      .then(({ cast = [], crew = [] }) => {
        if (!controller.signal.aborted) setCredits({ cast, crew });
      })
      .catch(() => {});

    return () => controller.abort();
  }, [id]);

  return (
    <div className="site-width subpage">
      <Helmet><title>{movie ? movie.title + ' | SineArsip' : 'Movie details | SineArsip'}</title></Helmet>
      <Link to="/" className="back-link"><FiArrowLeft aria-hidden="true" /> Discover movies</Link>
      {!movie && (
        <p role="status" className="catalog-status">
          {error ? 'Movie details couldn’t load.' : 'Loading movie details…'}
        </p>
      )}
      {movie && (
        <article>
          <MovieSummary movie={movie} crew={credits.crew} onPlayTrailer={() => setShowPlayer(true)} />
          <MovieTrailer movie={movie} showPlayer={showPlayer} setShowPlayer={setShowPlayer} />
          <WatchProviders movieId={movie.id} />
          {credits.cast.length > 0 && (
            <section className="cast-section">
              <h2 className="section-title">Cast</h2>
              <ul className="cast-grid">
                {credits.cast.map((person) => (
                  <li key={person.credit_id}>
                    <Link to={'/actor/' + person.id} state={{ fromMovie: id }} className="cast-link">
                      {person.profile_path ? (
                        <img loading="lazy" src={movieImage(person.profile_path, 'w185')} alt="" />
                      ) : (
                        <div className="portrait-placeholder" aria-hidden="true"><FiUser /></div>
                      )}
                      <p>{person.name}</p>
                      {person.character && <span>{person.character}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      )}
    </div>
  );
}
