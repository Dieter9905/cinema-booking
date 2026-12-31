import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, apiErrMsg } from '../lib/api';
import { MOVIE_STATUS, fmtDateLabel, fmtTime } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';
import Icon from '../components/Icon';

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [err, setErr] = useState('');
  const [activeDate, setActiveDate] = useState(null);

  useEffect(() => {
    setMovie(null); setSchedule(null); setErr('');
    Promise.all([api.movies.get(id), api.movies.showtimes(id, true)])
      .then(([m, s]) => { setMovie(m); setSchedule(s); setActiveDate(Object.keys(s).sort()[0] || null); })
      .catch((e) => setErr(apiErrMsg(e)));
  }, [id]);

  if (err) return <EmptyState icon="alert" text={err}><Link className="btn" to="/">Về trang chủ</Link></EmptyState>;
  if (!movie) return <LoadingState />;

  const dates = Object.keys(schedule).sort();
  const s = MOVIE_STATUS[movie.status] || { cls: 'badge-gray', label: movie.status };
  const list = activeDate ? (schedule[activeDate] || []) : [];

  return (
    <>
      <Link to="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 16, display: 'inline-flex' }}>← Danh sách phim</Link>
      <div className="movie-detail">
        <div className="poster">
          {movie.posterUrl ? <img src={movie.posterUrl} alt="" /> : (
            <div className="movie-poster" style={{ aspectRatio: '2/3', borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="frame" size={36} className="poster-fallback-icon" />
            </div>
          )}
        </div>
        <div>
          <span className={`badge ${s.cls}`}>{s.label}</span>
          <h1 style={{ marginTop: 10 }}>{movie.title}</h1>
          <div style={{ margin: '8px 0' }}>{(movie.genres || []).map((g) => <span key={g.id} className="genre-tag">{g.name}</span>)}</div>
          <div className="info-row"><span className="k">Đạo diễn</span><span>{movie.director || '—'}</span></div>
          <div className="info-row"><span className="k">Thời lượng</span><span>{movie.durationMin ? `${movie.durationMin} phút` : '—'}</span></div>
          <div className="info-row"><span className="k">Phân loại</span><span>{movie.ageRating || '—'}</span></div>
          <div className="info-row"><span className="k">Khởi chiếu</span><span>{movie.releaseDate || '—'}</span></div>
          <p style={{ marginTop: 14, color: 'var(--text-muted)' }}>{movie.description || 'Chưa có mô tả.'}</p>

          <h3 style={{ marginTop: 24 }}>Lịch chiếu</h3>
          {!dates.length ? <EmptyState icon="calendar" text="Hiện chưa có suất chiếu nào sắp tới." /> : (
            <>
              <div className="date-tabs">
                {dates.map((d) => {
                  const lbl = fmtDateLabel(d);
                  return (
                    <div key={d} className={`date-tab ${d === activeDate ? 'active' : ''}`} onClick={() => setActiveDate(d)}>
                      <span className="d">{lbl.short}</span>{lbl.weekday}
                    </div>
                  );
                })}
              </div>
              <div className="showtime-list">
                {list.length === 0 ? <EmptyState icon="calendar" text="Không có suất trong ngày này" /> : list.map((st) => {
                  const disabled = st.status !== 'OPEN' || (st.availableSeats !== null && st.availableSeats <= 0);
                  return (
                    <button key={st.id} type="button" className={`showtime-chip ${disabled ? 'disabled' : ''}`} disabled={disabled}
                      onClick={() => navigate(`/seats/${st.id}`)}>
                      <span className="time">{fmtTime(st.startTime)}</span>
                      <span className="room">{st.roomName} · {st.screenType}</span>
                      <span className="room">{disabled ? (st.status !== 'OPEN' ? 'Đã hủy' : 'Hết ghế') : `${st.availableSeats} ghế trống`}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
