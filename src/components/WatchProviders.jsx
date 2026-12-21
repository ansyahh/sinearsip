import { useEffect, useState } from 'react';
import { FiExternalLink } from 'react-icons/fi';
import { fetchTmdb, movieImage } from '../tmdb';

const categories = [
  ['flatrate', 'Subscription'],
  ['rent', 'Rent'],
  ['buy', 'Buy'],
  ['free', 'Free'],
  ['ads', 'Free with ads'],
];

export default function WatchProviders({ movieId }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const path = '/movie/' + encodeURIComponent(movieId) + '/watch/providers';

    fetchTmdb(path, {}, controller.signal)
      .then(({ results }) => {
        if (!controller.signal.aborted) setResult({ availability: results?.ID });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ error: true });
      });

    return () => controller.abort();
  }, [movieId, attempt]);

  const availability = result?.availability;
  const available = categories.filter(([key]) => availability?.[key]?.length);
  const availabilityLink = availability?.link?.startsWith('https://www.themoviedb.org/')
    ? availability.link
    : null;

  return (
    <section className="watch-section" aria-labelledby="watch-heading">
      <h2 className="section-title" id="watch-heading">Where to watch in Indonesia</h2>
      <div className="watch-panel">
        {!result && <p role="status">Checking availability…</p>}
        {result?.error && (
          <div className="trailer-actions">
            <p role="status">Watch options couldn’t load.</p>
            <button className="button button-outline" type="button" onClick={() => {
              setResult(null);
              setAttempt((current) => current + 1);
            }}>
              Try again
            </button>
          </div>
        )}
        {result && !result.error && (available.length ? (
          <>
            <div className="watch-options">
              {available.map(([key, label]) => (
                <div key={key}>
                  <h3>{label}</h3>
                  <ul>
                    {availability[key].map((provider) => (
                      <li key={provider.provider_id}>
                        {provider.logo_path && <img loading="lazy" src={movieImage(provider.logo_path, 'w92')} alt="" />}
                        <span>{provider.provider_name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="watch-footer">
              <p>Availability data by <a href="https://www.justwatch.com/id" target="_blank" rel="noreferrer">JustWatch</a>.</p>
              {availabilityLink && (
                <a className="watch-link" href={availabilityLink} target="_blank" rel="noreferrer">
                  View watch options on TMDB <FiExternalLink aria-hidden="true" />
                </a>
              )}
            </div>
          </>
        ) : <p>No watch options are listed for Indonesia.</p>)}
      </div>
    </section>
  );
}
