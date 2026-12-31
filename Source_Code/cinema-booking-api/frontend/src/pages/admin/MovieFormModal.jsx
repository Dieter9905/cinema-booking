import { useState } from 'react';
import Modal, { ModalHead } from '../../components/Modal';
import { api, apiErrMsg } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const AGE_RATINGS = ['P', 'K', 'T13', 'T16', 'T18'];
const STATUSES = [['COMING_SOON', 'Sắp chiếu'], ['NOW_SHOWING', 'Đang chiếu'], ['STOPPED', 'Ngừng chiếu']];

export default function MovieFormModal({ movie, genres, onClose, onSaved }) {
  const toast = useToast();
  const [genreIds, setGenreIds] = useState(new Set((movie?.genres || []).map((g) => g.id)));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function toggleGenre(id) {
    setGenreIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const fd = new FormData(e.target);
    const payload = {
      title: fd.get('title'), description: fd.get('description') || null, director: fd.get('director') || null,
      durationMin: Number(fd.get('durationMin')), ageRating: fd.get('ageRating') || null,
      releaseDate: fd.get('releaseDate') || null, posterUrl: fd.get('posterUrl') || null,
      status: fd.get('status'), genreIds: [...genreIds],
    };
    try {
      if (movie) await api.movies.update(movie.id, payload); else await api.movies.create(payload);
      toast('ok', movie ? 'Đã cập nhật phim' : 'Đã thêm phim mới');
      onSaved();
    } catch (e) { setErr(apiErrMsg(e)); } finally { setBusy(false); }
  }

  return (
    <Modal onClose={onClose}>
      <ModalHead title={movie ? 'Sửa phim' : 'Thêm phim mới'} onClose={onClose} />
      <div className="modal-body">
        <form onSubmit={submit}>
          <div className="field"><label>Tên phim *</label><input name="title" required maxLength={200} defaultValue={movie?.title} /></div>
          <div className="field"><label>Mô tả</label><textarea name="description" defaultValue={movie?.description} /></div>
          <div className="form-row">
            <div className="field"><label>Đạo diễn</label><input name="director" maxLength={100} defaultValue={movie?.director} /></div>
            <div className="field"><label>Thời lượng (phút) *</label><input name="durationMin" type="number" min={1} max={400} required defaultValue={movie?.durationMin || ''} /></div>
          </div>
          <div className="form-row">
            <div className="field"><label>Phân loại độ tuổi</label>
              <select name="ageRating" defaultValue={movie?.ageRating || ''}>
                <option value="">—</option>
                {AGE_RATINGS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="field"><label>Ngày khởi chiếu</label><input name="releaseDate" type="date" defaultValue={movie?.releaseDate || ''} /></div>
          </div>
          <div className="field"><label>Poster URL</label><input name="posterUrl" maxLength={500} defaultValue={movie?.posterUrl} /></div>
          <div className="field"><label>Trạng thái</label>
            <select name="status" defaultValue={movie?.status || 'COMING_SOON'}>
              {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="field"><label>Thể loại</label>
            <div className="checkbox-grid">
              {genres.map((g) => (
                <label key={g.id} className="checkbox-chip">
                  <input type="checkbox" checked={genreIds.has(g.id)} onChange={() => toggleGenre(g.id)} /> {g.name}
                </label>
              ))}
            </div>
          </div>
          {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
          <div className="modal-foot" style={{ padding: 0, marginTop: 18 }}>
            <button type="button" className="btn" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{movie ? 'Lưu thay đổi' : 'Thêm phim'}</button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
