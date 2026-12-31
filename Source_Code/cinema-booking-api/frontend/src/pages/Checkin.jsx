import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../lib/api';
import { fmtDateTime, fmtTime, pad } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';
import { useToast } from '../context/ToastContext';

export default function Checkin() {
  const toast = useToast();
  const [movies, setMovies] = useState([]);
  const [movieId, setMovieId] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
  const [showtimes, setShowtimes] = useState([]);
  const [showtimeId, setShowtimeId] = useState('');
  const [tickets, setTickets] = useState(null);
  const [err, setErr] = useState('');
  const [checkingIn, setCheckingIn] = useState(new Set());

  useEffect(() => { api.movies.list({}).then(setMovies).catch(() => {}); }, []);

  useEffect(() => {
    setShowtimeId('');
    setTickets(null);
    api.showtimes.list({ movieId: movieId || undefined, date: date || undefined })
      .then(setShowtimes)
      .catch((e) => toast('err', apiErrMsg(e)));
  }, [movieId, date]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!showtimeId) { setTickets(null); return; }
    setTickets(null);
    api.showtimes.tickets(showtimeId).then((t) => { setTickets(t); setErr(''); }).catch((e) => setErr(apiErrMsg(e)));
  }, [showtimeId]);

  async function checkin(t) {
    setCheckingIn((s) => new Set(s).add(t.id));
    try {
      await api.tickets.checkin(t.id);
      setTickets((list) => list.map((x) => (x.id === t.id ? { ...x, checkedInAt: new Date().toISOString() } : x)));
      toast('ok', 'Đã check-in ghế ' + t.seatCode);
    } catch (e) {
      toast('err', apiErrMsg(e));
    } finally {
      setCheckingIn((s) => { const n = new Set(s); n.delete(t.id); return n; });
    }
  }

  return (
    <>
      <div className="page-head"><div><h1>Check-in vé</h1><p className="subtitle">Chọn suất chiếu để xem danh sách vé và check-in tại cửa</p></div></div>
      <div className="toolbar">
        <select value={movieId} onChange={(e) => setMovieId(e.target.value)}>
          <option value="">Tất cả phim</option>
          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={showtimeId} onChange={(e) => setShowtimeId(e.target.value)}>
          <option value="">— Chọn suất chiếu —</option>
          {showtimes.map((s) => <option key={s.id} value={s.id}>{fmtTime(s.startTime)} · {s.movieTitle} · {s.roomName}</option>)}
        </select>
      </div>
      {!showtimeId ? <EmptyState icon="door" text="Chọn một suất chiếu ở trên để xem danh sách vé." /> :
        err ? <EmptyState icon="alert" text={err} /> :
        tickets === null ? <LoadingState /> :
        !tickets.length ? <EmptyState icon="ticket" text="Suất chiếu này chưa có vé nào." /> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Ghế</th><th>Khách hàng</th><th>Mã đơn</th><th>Trạng thái</th><th>Giờ check-in</th><th>Thao tác</th></tr></thead>
          <tbody>
            {tickets.map((t) => {
              const checkedIn = !!t.checkedInAt;
              const bookable = t.status === 'BOOKED' && !checkedIn;
              return (
                <tr key={t.id}>
                  <td><b>{t.seatCode}</b></td>
                  <td>{t.customerName || 'Khách vãng lai'}</td>
                  <td>#{t.bookingId}</td>
                  <td>
                    {checkedIn ? <span className="badge badge-green">✓ Đã vào rạp</span>
                      : t.status === 'BOOKED' ? <span className="badge badge-gold">Chưa vào rạp</span>
                      : <span className="badge badge-gray">{t.status}</span>}
                  </td>
                  <td>{checkedIn ? fmtDateTime(t.checkedInAt) : '—'}</td>
                  <td>{bookable
                    ? <button type="button" className="btn btn-sm btn-primary" disabled={checkingIn.has(t.id)} onClick={() => checkin(t)}>Check-in</button>
                    : <button type="button" className="btn btn-sm" disabled>{checkedIn ? 'Đã check-in' : 'Chưa thanh toán'}</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
    </>
  );
}
