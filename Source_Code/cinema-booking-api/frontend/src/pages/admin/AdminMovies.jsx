import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import MovieFormModal from './MovieFormModal';

const STATUS_LABEL = { COMING_SOON: 'Sắp chiếu', NOW_SHOWING: 'Đang chiếu', STOPPED: 'Ngừng chiếu' };

export default function AdminMovies() {
  const toast = useToast();
  const confirm = useConfirm();
  const [genres, setGenres] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [genreId, setGenreId] = useState('');
  const [movies, setMovies] = useState(null);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(undefined); // undefined=closed, null=new, object=edit

  useEffect(() => { api.genres.list().then(setGenres).catch(() => {}); }, []);

  const load = () => {
    setErr('');
    api.movies.list({ keyword, status: status || undefined, genreId: genreId || undefined })
      .then(setMovies)
      .catch((e) => setErr(apiErrMsg(e)));
  };
  useEffect(() => { const t = setTimeout(load, keyword ? 350 : 0); return () => clearTimeout(t); }, [keyword, status, genreId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function changeStatus(m, newStatus) {
    try { await api.movies.changeStatus(m.id, newStatus); toast('ok', 'Đã đổi trạng thái'); }
    catch (e) { toast('err', apiErrMsg(e)); }
    load();
  }
  async function remove(m) {
    const ok = await confirm('Xóa phim này? Chỉ xóa được khi phim chưa có suất chiếu.', 'Xóa phim');
    if (!ok) return;
    try { await api.movies.remove(m.id); toast('ok', 'Đã xóa phim'); load(); }
    catch (e) { toast('err', apiErrMsg(e)); }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Quản lý phim</h1><p className="subtitle">Thêm, sửa, xóa và đổi trạng thái phim</p></div>
        <button className="btn btn-primary" onClick={() => setEditing(null)}>+ Thêm phim</button>
      </div>
      <div className="toolbar">
        <input className="grow" placeholder="Tìm theo tên phim / đạo diễn..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
          <option value="">Tất cả thể loại</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : movies === null ? <LoadingState /> : !movies.length ? (
        <EmptyState icon="frame" text="Chưa có phim nào." />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th></th><th>Tên phim</th><th>Đạo diễn</th><th>Thời lượng</th><th>Độ tuổi</th><th>Thể loại</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {movies.map((m) => (
              <tr key={m.id}>
                <td>{m.posterUrl ? <img className="thumb-sm" src={m.posterUrl} alt="" /> : <div className="thumb-sm" />}</td>
                <td className="wrap"><b>{m.title}</b></td>
                <td>{m.director || '—'}</td>
                <td>{m.durationMin ? `${m.durationMin} phút` : '—'}</td>
                <td>{m.ageRating || '—'}</td>
                <td className="wrap">{(m.genres || []).map((g) => g.name).join(', ')}</td>
                <td>
                  <select className="statusSel" value={m.status} onChange={(e) => changeStatus(m, e.target.value)}>
                    {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </td>
                <td><div className="row-actions">
                  <button className="btn btn-sm" onClick={() => setEditing(m)}>Sửa</button>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(m)}>Xóa</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      {editing !== undefined && (
        <MovieFormModal movie={editing} genres={genres} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); load(); }} />
      )}
    </>
  );
}
