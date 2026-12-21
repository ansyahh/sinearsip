import { Helmet } from 'react-helmet';
import Header from '../components/Header';
import { MovieFeed } from '../components/Movies';

export default function Upcoming() {
  return (
    <section className="site-width subpage catalog">
      <Helmet><title>SineArsip | Upcoming</title></Helmet>
      <Header>Upcoming movies</Header>
      <MovieFeed endpoint="/movie/upcoming" />
    </section>
  );
}
