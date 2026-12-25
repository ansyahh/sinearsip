import { Navigate, Route, Routes } from 'react-router-dom';
import { Detail } from './components/Detail';
import Navbar from './components/Navbar';
import Container from './pages/Container';
import Trending from './pages/Trending';
import Upcoming from './pages/Upcoming';
import Favorite from './pages/Favoritepage';
import Player from './pages/Player';
import Actor from './pages/Actor';
import Classics from './pages/Classics';

export default function App() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="site-main">
        <Routes>
          <Route path="/" element={<Container />} />
          <Route path="/search/:query" element={<Container />} />
          <Route path="/search/" element={<Container />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/upcoming" element={<Upcoming />} />
          <Route path="/moviedetail/:id" element={<Detail />} />
          <Route path="/actor/:id" element={<Actor />} />
          <Route path="/classics" element={<Classics />} />
          <Route path="/favorite" element={<Favorite />} />
          <Route path="/player/:id/:title" element={<Player />} />
          <Route path="/player/:id" element={<Player />} />
        </Routes>
      </main>
    </>
  );
}
