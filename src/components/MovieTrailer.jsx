import { useEffect, useId, useState } from 'react';
import { FiExternalLink, FiPlay } from 'react-icons/fi';
import { fetchTmdb } from '../tmdb';

function youtubeTrailers(results) {
  return results.filter(({ type, site, key }) => (
    type === 'Trailer' && site === 'YouTube' && typeof key === 'string' && /^[\w-]{11}$/.test(key)
  ));
}

async function findTrailer(id, originalLanguage, signal) {
  const path = '/movie/' + encodeURIComponent(id) + '/videos';
  const english = youtubeTrailers((await fetchTmdb(path, {}, signal)).results);
  const official = english.find((video) => video.official);

  if (official) return official;
  if (!originalLanguage || originalLanguage === 'en') return english[0];

  try {
    const local = youtubeTrailers((await fetchTmdb(path, { language: originalLanguage }, signal)).results);
    return local.find((video) => video.official) ?? english[0] ?? local[0];
  } catch (error) {
    if (english.length) return english[0];
    throw error;
  }
}

export default function MovieTrailer({ movie, showPlayer, setShowPlayer }) {
  const playerId = useId();
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    findTrailer(movie.id, movie.original_language, controller.signal)
      .then((video) => {
        if (!controller.signal.aborted) setResult({ video });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ error: true });
      });
    return () => controller.abort();
  }, [movie.id, movie.original_language, attempt]);

  const video = result?.video;

  return (
    <section className="trailer-section" id="movie-trailer" tabIndex={-1} aria-labelledby="trailer-heading">
      <h2 className="section-title" id="trailer-heading">Trailer</h2>
      <div className="trailer-panel">
        {!result && <p role="status">Loading trailer…</p>}
        {result?.error && (
          <div className="trailer-actions">
            <p role="status">The trailer couldn’t load.</p>
            <button className="button button-outline" type="button" onClick={() => {
              setResult(null);
              setAttempt((current) => current + 1);
            }}>
              Try again
            </button>
          </div>
        )}
        {result && !result.error && !video && <p>No trailer is available for this movie.</p>}
        {video && (
          <>
            <div className="trailer-actions">
              <button
                className="button button-primary"
                type="button"
                aria-expanded={showPlayer}
                aria-controls={playerId}
                onClick={() => setShowPlayer((open) => !open)}
              >
                {showPlayer ? 'Hide player' : <><FiPlay aria-hidden="true" /> Play trailer</>}
              </button>
              <a
                className="button button-outline"
                href={'https://www.youtube.com/watch?v=' + video.key}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch on YouTube <FiExternalLink aria-hidden="true" />
              </a>
            </div>
            <div id={playerId} hidden={!showPlayer}>
              {showPlayer && (
                <iframe
                  className="player-frame trailer-frame"
                  title={movie.title + ' trailer'}
                  src={'https://www.youtube-nocookie.com/embed/' + video.key + '?autoplay=1'}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
