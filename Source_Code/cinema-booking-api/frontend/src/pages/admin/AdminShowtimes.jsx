import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { SHOWTIME_STATUS, fmtDateTime, money } from '../../lib/format';
import ShowtimeFormModal from './ShowtimeFormModal';

export default function AdminShowtimes() {
  const toast = useToast();
  const confirm = useConfirm();
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [movieId, setMovieId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(undefined);

  useEffect(() => { Promise.all([api.movies.list({}), api.rooms.list()]).then(([m, r]) => { setMovies(m); setRooms(r); }).catch(() => {}); }, []);

  const load = () => {
    setErr('');
    api.showtimes.list({ movieId: movieId || undefined, roomId: roomId || undefined, date: date || undefined, status: status || undefined })
      .then(setList).catch((e) => setErr(apiErrMsg(e)));
  };
  useEffect(load, [movieId, roomId, date, status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function cancelShowtime(s) {
    const ok = await confirm('Hủy suất chiếu này?', 'Hủy suất');
    if (!ok) return;
    try { await api.showtimes.cancel(s.id); toast('ok', 'Đã hủy suất chiếu'); load(); } catch (e) { toast('err', apiErrMsg(e)); }
  }
  async function removeShowtime(s) {
    const ok = await confirm('Xóa suất chiếu này? Chỉ xóa được khi chưa có đơn đặt vé.', 'Xóa suất');
    if (!ok) return;
    try { await api.showtimes.remove(s.id); toast('ok', 'Đã xóa suất chiếu'); load(); } catch (e) { toast('err', apiErrMsg(e)); }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Quản lý suất chiếu</h1><p className="subtitle">Thêm, sửa, hủy và xóa suất chiếu</p></div>
        <button className="btn btn-primary" onClick={() => setEditing(null)}>+ Thêm suất chiếu</button>
      </div>
      <div className="toolbar">
        <select value={movieId} onChange={(e) => setMovieId(e.target.value)}>
          <option value="">Tất cả phim</option>
          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          <option value="">Tất cả phòng</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="OPEN">Đang mở bán</option>
          <option value="CANCELLED">Đã hủy</option>
          <option value="FINISHED">Đã chiếu xong</option>
        </select>
        <button className="btn btn-sm" onClick={() => { setMovieId(''); setRoomId(''); setDate(''); setStatus(''); }}>Xóa lọc</button>
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : list === null ? <LoadingState /> : !list.length ? (
        <EmptyState icon="calendar" text="Không có suất chiếu nào phù hợp." />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Phim</th><th>Phòng</th><th>Bắt đầu</th><th>Kết thúc</th><th>Giá vé gốc</th><th>Ghế</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {list.map((s) => {
              const st = SHOWTIME_STATUS[s.status] || { cls: 'badge-gray', label: s.status };
              return (
                <tr key={s.id}>
                  <td className="wrap"><b>{s.movieTitle}</b></td>
                  <td>{s.roomName}<br /><span style={{ color: 'var(--text-muted)', fontSize: '.76rem' }}>{s.screenType}</span></td>
                  <td>{fmtDateTime(s.startTime)}</td>
                  <td>{fmtDateTime(s.endTime)}</td>
                  <td>{money(s.basePrice)}</td>
                  <td>{s.soldSeats ?? 0}/{s.totalSeats ?? '—'}</td>
                  <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                  <td><div className="row-actions">
                    <button className="btn btn-sm" onClick={() => setEditing(s)}>Sửa</button>
                    {s.status === 'OPEN' && <button className="btn btn-sm" onClick={() => cancelShowtime(s)}>Hủy</button>}
                    <button className="btn btn-sm btn-danger" onClick={() => removeShowtime(s)}>Xóa</button>
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
      {editing !== undefined && (
        <ShowtimeFormModal showtime={editing} movies={movies} rooms={rooms} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); load(); }} />
      )}
    </>
  );
}
