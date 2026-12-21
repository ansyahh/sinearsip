import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight, FiUser } from 'react-icons/fi';
import { Helmet } from 'react-helmet';
import { fetchTmdb, movieImage } from '../tmdb';
import noImage from '../assets/images/no-image.jpg';

function groupMovies(credits) {
  const movies = new Map();

  for (const credit of credits) {
    const movie = movies.get(credit.id) ?? { ...credit, roles: new Set() };
    if (credit.character?.trim()) movie.roles.add(credit.character.trim());
    if (!movie.release_date && credit.release_date) movie.release_date = credit.release_date;
    movies.set(credit.id, movie);
  }

  const years = new Map();
  const decades = new Map();
  const sorted = [...movies.values()].sort((a, b) => {
    const aDate = a.release_date || '9999';
    const bDate = b.release_date || '9999';
    return aDate.localeCompare(bDate) || a.title.localeCompare(b.title);
  });

  for (const movie of sorted) {
    const year = movie.release_date?.slice(0, 4) || 'Release year unknown';
    if (!years.has(year)) {
      years.set(year, []);
      if (/^\d{4}$/.test(year)) {
        const decade = year.slice(0, 3) + '0s';
        if (!decades.has(decade)) decades.set(decade, year);
      }
    }
    years.get(year).push(movie);
  }

  return { years, decades, count: movies.size };
}

export default function Actor() {
  const { id } = useParams();
  return <ActorProfile key={id} id={id} />;
}

function ActorProfile({ id }) {
  const { state } = useLocation();
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    fetchTmdb('/person/' + encodeURIComponent(id), { append_to_response: 'movie_credits' }, controller.signal)
      .then((person) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(person.movie_credits?.cast)) throw new Error('Movie credits missing');
        setProfile({ person, ...groupMovies(person.movie_credits.cast) });
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [id, attempt]);

  const fromMovie = state?.fromMovie;
  const moviePath = fromMovie ? '/moviedetail/' + encodeURIComponent(fromMovie) : '/';

  return (
    <div className="site-width subpage">
      <Helmet><title>{profile?.person.name || 'Actor profile'} | SineArsip</title></Helmet>
      <Link to={moviePath} className="back-link">
        <FiArrowLeft aria-hidden="true" /> {fromMovie ? 'Back to movie' : 'Discover movies'}
      </Link>
      {!profile && (
        <div className="catalog-status" role="status">
          <p>{failed ? 'This actor’s filmography couldn’t load.' : 'Loading filmography…'}</p>
          {failed && (
            <button className="button button-outline" type="button" onClick={() => {
              setFailed(false);
              setAttempt((current) => current + 1);
            }}>
              Try again
            </button>
          )}
        </div>
      )}
      {profile && (
        <>
          <div className="detail-card actor-profile">
            {profile.person.profile_path ? (
              <img className="detail-poster" src={movieImage(profile.person.profile_path, 'w342')} alt="" />
            ) : (
              <div className="detail-poster portrait-placeholder" aria-hidden="true"><FiUser /></div>
            )}
            <div>
              <h1 className="section-title">{profile.person.name}</h1>
              <p className="actor-film-count">{profile.count} {profile.count === 1 ? 'film' : 'films'}</p>
              {profile.person.biography?.trim() && (
                <details className="actor-bio">
                  <summary>Biography</summary>
                  <p>{profile.person.biography}</p>
                </details>
              )}
            </div>
          </div>
          <section className="filmography" aria-label="Filmography">
            <h2 className="section-title">Filmography</h2>
            {profile.decades.size > 1 && (
              <nav className="decade-nav" aria-label="Jump to a decade">
                {[...profile.decades].map(([decade, year]) => (
                  <a key={decade} href={'#film-year-' + year}>{decade}</a>
                ))}
              </nav>
            )}
            {profile.count === 0 ? (
              <p className="catalog-status">No film credits are available for this actor.</p>
            ) : (
              <ol className="film-timeline">
                {[...profile.years].map(([year, movies]) => (
                  <li className="film-timeline-year" key={year}>
                    <h3 id={'film-year-' + year} tabIndex={-1}>{year}</h3>
                    <ul className="film-timeline-list">
                      {movies.map((movie) => (
                        <li key={movie.id}>
                          <Link to={'/moviedetail/' + movie.id} className="film-timeline-link">
                            <img src={movieImage(movie.poster_path, 'w154') || noImage} loading="lazy" alt="" />
                            <span>
                              <span className="film-timeline-title">{movie.title}</span>
                              <span className="film-timeline-role">
                                {movie.roles.size ? 'As ' + [...movie.roles].join(' · ') : 'Role not listed'}
                              </span>
                            </span>
                            <FiArrowUpRight aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
}
