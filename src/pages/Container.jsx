import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Movies from '../components/Movies';
import TrendingHero from '../components/TrendingHero';
import Search from './Search';

export default function Container() {
  const { query } = useParams();

  return (
    <div className="site-width">
      <Helmet><title>SineArsip | {query ? 'Search' : 'Discover movies'}</title></Helmet>
      <TrendingHero query={query} />
      {query ? <Search query={query} /> : <Movies />}
    </div>
  );
}
