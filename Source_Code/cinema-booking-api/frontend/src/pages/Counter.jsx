import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiErrMsg } from '../lib/api';
import { fmtDateTime } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';

export default function Counter() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [movieId, setMovieId] = useState('');
  const [date, setDate] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => { api.movies.list({}).then(setMovies).catch(() => {}); }, []);

  useEffect(() => {
    setList(null);
    api.showtimes.list({ movieId: movieId || undefined, date: date || undefined, status: 'OPEN' })
      .then((l) => { setList(l); setErr(''); })
      .catch((e) => setErr(apiErrMsg(e)));
  }, [movieId, date]);

  return (
    <>
      <div className="page-head"><div><h1>Quầy vé</h1><p className="subtitle">Chọn phim, suất chiếu rồi chọn ghế cho khách tại quầy</p></div></div>
      <div className="toolbar">
        <select value={movieId} onChange={(e) => setMovieId(e.target.value)}>
          <option value="">Tất cả phim</option>
          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="button" className="btn btn-sm" onClick={() => { setMovieId(''); setDate(''); }}>Xóa lọc</button>
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : list === null ? <LoadingState /> : !list.length ? (
        <EmptyState icon="calendar" text="Không có suất chiếu nào phù hợp." />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Phim</th><th>Phòng</th><th>Bắt đầu</th><th>Ghế trống</th><th></th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td className="wrap"><b>{s.movieTitle}</b></td>
                <td>{s.roomName}<br /><span style={{ color: 'var(--text-muted)', fontSize: '.76rem' }}>{s.screenType}</span></td>
                <td>{fmtDateTime(s.startTime)}</td>
                <td>{(s.totalSeats ?? 0) - (s.soldSeats ?? 0)}/{s.totalSeats ?? '—'}</td>
                <td><button type="button" className="btn btn-sm btn-primary" onClick={() => navigate(`/seats/${s.id}`)}>Chọn ghế →</button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
