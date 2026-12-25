import { Link } from 'react-router-dom';
import { FiBookmark, FiPlay } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import { movieImage } from '../tmdb';
import { useBookmark } from '../useBookmark';
import noImage from '../assets/images/no-image.jpg';

export default function Moviecard({ movie, onRemove, showPlay = false }) {
  const [bookmarked, toggleBookmark] = useBookmark(movie, onRemove);
  const title = movie.title || movie.name;
  const year = (movie.release_date || movie.first_air_date)?.slice(0, 4);
  const rating = movie.vote_average;

  return (
    <article className="movie-card">
      <Link className="movie-link" to={(showPlay ? '/player/' : '/moviedetail/') + movie.id}>
        <div className="movie-poster">
          <img
            src={movie.poster_url || movieImage(movie.poster_path, 'w342') || noImage}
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
      {showPlay && (
        <Link className="button button-primary classic-play" to={'/player/' + movie.id} aria-label={'Watch movie: ' + title}>
          <FiPlay aria-hidden="true" /> Watch movie
        </Link>
      )}
    </article>
  );
}
