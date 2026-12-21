import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import { movieImage } from '../tmdb';
import noImage from '../assets/images/no-image.jpg';

export default function Moviecard({ movie, onRemove }) {
  const [bookmarked, setBookmarked] = useState(() => localStorage.getItem(movie.id) !== null);
  const title = movie.title || movie.name;
  const year = (movie.release_date || movie.first_air_date)?.slice(0, 4);
  const rating = movie.vote_average;

  function toggleBookmark() {
    if (bookmarked) {
      localStorage.removeItem(movie.id);
      onRemove?.(movie.id);
    } else {
      localStorage.setItem(movie.id, JSON.stringify(movie));
    }
    setBookmarked(!bookmarked);
  }

  return (
    <article className="movie-card">
      <Link className="movie-link" to={'/moviedetail/' + movie.id}>
        <div className="movie-poster">
          <img
            src={movieImage(movie.poster_path, 'w342') || noImage}
            alt=""
            loading="lazy"
            onError={(event) => {
              if (!event.currentTarget.src.endsWith(noImage)) event.currentTarget.src = noImage;
            }}
          />
        </div>
        <h3>{title}</h3>
      </Link>
      <button
        type="button"
        className="bookmark"
        aria-label={(bookmarked ? 'Remove from watchlist: ' : 'Save to watchlist: ') + title}
        aria-pressed={bookmarked}
        onClick={toggleBookmark}
      >
        <FiBookmark aria-hidden="true" />
      </button>
      <div className="movie-meta">
        <span>{year}</span>
        {rating > 0 && (
          <span className="movie-rating" aria-label={'Rating ' + rating.toFixed(1) + ' out of 10'}>
            <AiFillStar aria-hidden="true" /> {rating.toFixed(1)}
          </span>
        )}
      </div>
    </article>
  );
}
