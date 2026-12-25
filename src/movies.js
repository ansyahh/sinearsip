/** Authorized video URLs indexed by TMDB movie ID. */
const movieSources = {};

export function getMovieSource(movieId) {
  return Object.hasOwn(movieSources, movieId) ? movieSources[movieId] : null;
}
