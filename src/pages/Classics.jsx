import { Helmet } from 'react-helmet';
import Header from '../components/Header';
import Moviecard from '../components/Moviecard';
import { classicFilms } from '../movies';

export default function Classics() {
  return (
    <section className="site-width subpage catalog">
      <Helmet><title>SineArsip | Classics</title></Helmet>
      <Header>Classic films</Header>
      <p className="classics-intro">Public-domain films you can watch in full on SineArsip.</p>
      <div className="movie-grid">
        {classicFilms.map((movie) => (
          <Moviecard key={movie.id} movie={movie} showPlay />
        ))}
      </div>
    </section>
  );
}
