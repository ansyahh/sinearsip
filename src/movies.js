const commons = 'https://commons.wikimedia.org/wiki/File:';
const media = 'https://upload.wikimedia.org/wikipedia/commons/';

// Each entry uses a specific, checked copy with no audio track.
export const classicFilms = [
  {
    id: 775,
    title: 'A Trip to the Moon',
    release_date: '1902-07-12',
    poster_path: '/9o0v5LLFk51nyTBHZSre6OB37n2.jpg',
    source: commons + 'Le_Voyage_dans_la_Lune_(1902).webm',
    video: media + 'transcoded/6/6d/Le_Voyage_dans_la_Lune_%281902%29.webm/Le_Voyage_dans_la_Lune_%281902%29.webm.480p.vp9.webm',
  },
  {
    id: 108285,
    title: 'The Human Fly',
    release_date: '1902-08-18',
    poster_path: '/3KoR4aXJFfmUIDsvzkMCqfTV0ah.jpg',
    source: commons + 'L%27Homme_mouche_(1902).webm',
    video: media + 'transcoded/1/1e/L%27Homme_mouche_%281902%29.webm/L%27Homme_mouche_%281902%29.webm.480p.vp9.webm',
  },
  {
    id: 160,
    title: 'The Arrival of a Train at La Ciotat',
    release_date: '1896-06-30',
    poster_path: '/m5HSlaNCzwV95rAriDmT19el5h1.jpg',
    source: commons + 'L%27Arriv%C3%A9e_d%27un_train_en_gare_de_La_Ciotat%2C_Complete.webm',
    video: media + '6/67/L%27Arriv%C3%A9e_d%27un_train_en_gare_de_La_Ciotat%2C_Complete.webm',
  },
];

export function getClassicFilm(movieId) {
  return classicFilms.find((film) => String(film.id) === String(movieId));
}

/** Additional authorized video URLs indexed by TMDB movie ID. */
const movieSources = {};

export function getMovieSource(movieId) {
  if (Object.hasOwn(movieSources, movieId)) return movieSources[movieId];
  return getClassicFilm(movieId)?.video ?? null;
}
