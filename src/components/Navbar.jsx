import { Link, NavLink, useMatch } from 'react-router-dom';

const links = [
  { to: '/', label: 'Discover' },
  { to: '/trending', label: 'Trending' },
  { to: '/upcoming', label: 'Upcoming' },
  { to: '/classics', label: 'Classics' },
  { to: '/favorite', label: 'Watchlist' },
];

export default function Navbar() {
  const search = useMatch('/search/*');

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-width header-inner">
        <Link to="/" className="wordmark" aria-label="SineArsip home">
          <img className="wordmark-icon" src={import.meta.env.BASE_URL + 'sinearsip-logo.png'} alt="" width="34" height="34" />
          <span>Sine<span>Arsip</span></span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              aria-current={to === '/' && search ? 'location' : undefined}
              className={({ isActive }) => isActive || (to === '/' && search) ? 'is-current' : undefined}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
