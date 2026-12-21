import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiUser } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import { Helmet } from 'react-helmet';
import { fetchTmdb, movieImage } from '../tmdb';
import MovieTrailer from './MovieTrailer';
import WatchProviders from './WatchProviders';
import noImage from '../assets/images/no-image.jpg';

export function Detail() {
  const { id } = useParams();
  return <MovieDetail key={id} id={id} />;
}

function MovieDetail({ id }) {
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [error, setError] = useState(false);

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
      .then((data) => {
        if (!controller.signal.aborted) setCast(data.cast);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [id]);

  const poster = movieImage(movie?.poster_path);
  const backdrop = movieImage(movie?.backdrop_path, 'w780') || poster;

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

          <div className="detail-card movie-detail-card">
            {backdrop && (
              <>
                <img
                  className="movie-detail-backdrop"
                  src={backdrop}
                  alt=""
                  onError={(event) => {
                    if (poster && !event.currentTarget.src.endsWith(poster)) {
                      event.currentTarget.src = poster;
                    } else {
                      event.currentTarget.style.visibility = 'hidden';
                    }
                  }}
                />
                <span className="movie-detail-shade" aria-hidden="true" />
              </>
            )}
            <img className="detail-poster" src={poster || noImage} alt="" />
            <div>
              <h1 className="section-title">{movie.title}</h1>
              <div className="detail-meta">
                {movie.release_date && <time dateTime={movie.release_date}>{movie.release_date.slice(0, 4)}</time>}
                {movie.runtime > 0 && <span>{movie.runtime} min</span>}
                {movie.vote_average > 0 && (
                  <span className="movie-rating"><AiFillStar aria-hidden="true" /> {movie.vote_average.toFixed(1)}</span>
                )}
              </div>
              {movie.genres?.length > 0 && (
                <ul className="detail-genres" aria-label="Genres">
                  {movie.genres.map(({ id, name }) => <li key={id}>{name}</li>)}
                </ul>
              )}
              {movie.overview && <p className="detail-overview">{movie.overview}</p>}
            </div>
          </div>
          <MovieTrailer movie={movie} />
          <WatchProviders movieId={movie.id} />
          {cast.length > 0 && (
            <section className="cast-section">
              <h2 className="section-title">Cast</h2>
              <ul className="cast-grid">
                {cast.map((person) => (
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
