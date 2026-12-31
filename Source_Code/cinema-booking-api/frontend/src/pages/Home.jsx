import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiErrMsg } from '../lib/api';
import { MOVIE_STATUS } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';
import Icon from '../components/Icon';

export default function Home() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('NOW_SHOWING');
  const [keyword, setKeyword] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState(null);
  const [showtimeCounts, setShowtimeCounts] = useState({});
  const [err, setErr] = useState('');
  const [featured, setFeatured] = useState(null);

  useEffect(() => { api.genres.list().then(setGenres).catch(() => {}); }, []);

  useEffect(() => {
    api.movies.list({ status: 'NOW_SHOWING' })
      .then((list) => setFeatured(list[0] || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setMovies(null);
    const t = setTimeout(() => {
      api.movies.list({ keyword, status: status || undefined, genreId: genreId || undefined })
        .then((m) => {
          if (!alive) return;
          setMovies(m);
          setErr('');
          setShowtimeCounts({});
          m.forEach((movie) => {
            api.movies.showtimes(movie.id, true)
              .then((schedule) => {
                if (!alive) return;
                const count = Object.values(schedule).reduce((a, list) => a + list.length, 0);
                setShowtimeCounts((prev) => ({ ...prev, [movie.id]: count }));
              })
              .catch(() => {});
          });
        })
        .catch((e) => { if (alive) setErr(apiErrMsg(e)); });
    }, keyword ? 350 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [status, keyword, genreId]);

  return (
    <>
      {featured && <FeaturedHero m={featured} onClick={() => navigate(`/movie/${featured.id}`)} />}
      <div className="page-head">
        <div>
          <h1>Phim đang chiếu &amp; sắp chiếu</h1>
          <p className="subtitle">Chọn phim để xem lịch chiếu và đặt vé</p>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {[['NOW_SHOWING', 'Đang chiếu'], ['COMING_SOON', 'Sắp chiếu'], ['', 'Tất cả']].map(([v, label]) => (
            <button key={v} type="button" className={`tab ${status === v ? 'active' : ''}`} onClick={() => setStatus(v)}>{label}</button>
          ))}
        </div>
        <input className="grow" placeholder="Tìm theo tên phim / đạo diễn..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
          <option value="">Tất cả thể loại</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : movies === null ? <LoadingState /> : !movies.length ? (
        <EmptyState icon="frame" text="Không có phim nào phù hợp" />
      ) : (
        <div className="movie-grid">
          {movies.map((m) => <MovieCard key={m.id} m={m} showtimeCount={showtimeCounts[m.id]} onClick={() => navigate(`/movie/${m.id}`)} />)}
        </div>
      )}
    </>
  );
}

function FeaturedHero({ m, onClick }) {
  return (
    <div className="hero" onClick={onClick}>
      <div className="hero-glow" />
      <div className="hero-poster">
        {m.posterUrl
          ? <img src={m.posterUrl} alt="" />
          : <div className="movie-poster" style={{ height: '100%' }}><Icon name="frame" size={32} className="poster-fallback-icon" /></div>}
      </div>
      <div className="hero-content">
        <span className="hero-eyebrow">Suất chiếu nổi bật</span>
        <h1 className="hero-title">{m.title}</h1>
        <div className="hero-tags">
          {(m.genres || []).map((g) => <span key={g.id} className="genre-tag">{g.name}</span>)}
          {m.ageRating && <span className="genre-tag">{m.ageRating}</span>}
          {m.durationMin && <span className="genre-tag">{m.durationMin} phút</span>}
        </div>
        {m.description && <p className="hero-desc">{m.description}</p>}
        <button type="button" className="btn btn-primary hero-cta" onClick={onClick}>Xem lịch chiếu &amp; đặt vé →</button>
      </div>
    </div>
  );
}

function MovieCard({ m, showtimeCount, onClick }) {
  const s = MOVIE_STATUS[m.status] || { cls: 'badge-gray', label: m.status };
  return (
    <div className="movie-card" onClick={onClick}>
      <div className="movie-poster" style={m.posterUrl ? { backgroundImage: `url('${m.posterUrl}')` } : undefined}>
        <span className={`badge ${s.cls}`}>{s.label}</span>
        {!!showtimeCount && <span className="foil-plaque">{showtimeCount} suất</span>}
        {!m.posterUrl && <Icon name="frame" size={26} className="poster-fallback-icon" />}
      </div>
      <div className="movie-card-body">
        <div className="movie-card-title">{m.title}</div>
        <div className="movie-meta">{m.ageRating || ''} {m.durationMin ? `· ${m.durationMin} phút` : ''}</div>
        <div className="movie-meta">{(m.genres || []).map((g) => g.name).join(', ')}</div>
      </div>
    </div>
  );
}
