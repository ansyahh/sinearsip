import { Helmet } from 'react-helmet';
import Header from '../components/Header';
import { MovieFeed } from '../components/Movies';

export default function Trending() {
  return (
    <section className="site-width subpage catalog">
      <Helmet><title>SineArsip | Trending</title></Helmet>
      <Header>Trending movies</Header>
      <MovieFeed endpoint="/trending/movie/day" />
    </section>
  );
}
