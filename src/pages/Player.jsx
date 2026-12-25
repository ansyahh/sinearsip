import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Helmet } from 'react-helmet';
import WatchProviders from '../components/WatchProviders';
import { getMovieSource } from '../movies';
import { fetchTmdb } from '../tmdb';

export default function Player() {
  const { id } = useParams();
  return <MoviePlayer key={id} id={id} />;
}

function MoviePlayer({ id }) {
  const [title, setTitle] = useState('');
  const [videoError, setVideoError] = useState(false);
  const source = getMovieSource(id);

  useEffect(() => {
    const controller = new AbortController();
    window.scrollTo(0, 0);

    fetchTmdb('/movie/' + encodeURIComponent(id), {}, controller.signal)
      .then((movie) => {
        if (!controller.signal.aborted) setTitle(movie.title);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [id]);

  return (
    <section className="site-width subpage">
      <Helmet><title>{title || 'Movie player'} | SineArsip</title></Helmet>
      <Link className="back-link" to={'/moviedetail/' + encodeURIComponent(id)}>
        <FiArrowLeft aria-hidden="true" /> Movie details
      </Link>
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
      {videoError && <p className="catalog-status" role="status">The video couldn’t load. See other watch options below.</p>}
      <WatchProviders movieId={id} />
    </section>
  );
}
