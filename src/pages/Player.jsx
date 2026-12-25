import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Helmet } from 'react-helmet';
import WatchProviders from '../components/WatchProviders';
import { getClassicFilm, getMovieSource } from '../movies';
import { fetchTmdb } from '../tmdb';

export default function Player() {
  const { id } = useParams();
  return <MoviePlayer key={id} id={id} />;
}

function MoviePlayer({ id }) {
  const classic = getClassicFilm(id);
  const [movieTitle, setMovieTitle] = useState('');
  const [videoError, setVideoError] = useState(false);
  const source = getMovieSource(id);
  const title = classic?.title || movieTitle;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (classic) return;
    const controller = new AbortController();

    fetchTmdb('/movie/' + encodeURIComponent(id), {}, controller.signal)
      .then((movie) => {
        if (!controller.signal.aborted) setMovieTitle(movie.title);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [classic, id]);

  return (
    <section className="site-width subpage">
      <Helmet><title>{title || 'Movie player'} | SineArsip</title></Helmet>
      <Link className="back-link" to={classic ? '/classics' : '/moviedetail/' + encodeURIComponent(id)}>
        <FiArrowLeft aria-hidden="true" /> {classic ? 'Classic films' : 'Movie details'}
      </Link>
      {classic && <Link to="/classics" className="player-classics-link">Browse classics</Link>}
      <h1 className="section-title">{title || 'Movie player'}</h1>

      {source ? (
        <video
          className="player-frame"
          aria-label={title ? 'Watch ' + title : 'Movie player'}
          src={source}
          controls
          playsInline
          preload="metadata"
          onError={() => setVideoError(true)}
        />
      ) : (
        <p>This movie isn’t available to play on SineArsip.</p>
      )}
      {videoError && <p className="catalog-status" role="status">The video couldn’t load.</p>}
      {classic ? (
        <p className="player-credit">
          {classic.credit || 'Public-domain silent film'} ·{' '}
          <a href={classic.source} target="_blank" rel="noreferrer">{classic.sourceLabel || 'Source and rights on Wikimedia Commons'}</a>
        </p>
      ) : <WatchProviders movieId={id} />}
    </section>
  );
}
