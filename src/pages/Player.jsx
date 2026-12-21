import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Helmet } from 'react-helmet';
import { getSmashystreamUrl } from '../movies';
import { fetchTmdb } from '../tmdb';

export default function Player() {
  const { id } = useParams();
  return <MoviePlayer key={id} id={id} />;
}

function MoviePlayer({ id }) {
  const [title, setTitle] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchTmdb('/movie/' + encodeURIComponent(id), {}, controller.signal)
      .then((movie) => {
        if (!controller.signal.aborted) setTitle(movie.title);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [id]);

  return (
    <section className="site-width subpage">
      <Helmet><title>{title || 'Player'} | SineArsip</title></Helmet>
      <Link className="back-link" to={'/moviedetail/' + id}><FiArrowLeft aria-hidden="true" /> Movie details</Link>
      {title && <h1 className="section-title">{title}</h1>}
      <iframe className="player-frame" title={title || 'Movie player'} allowFullScreen src={getSmashystreamUrl(id)} />
    </section>
  );
}
