import { useState } from 'react';
import Modal, { ModalHead } from '../../components/Modal';
import { api, apiErrMsg } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { toLocalInputValue } from '../../lib/format';

const STATUSES = [['OPEN', 'Đang mở bán'], ['CANCELLED', 'Đã hủy'], ['FINISHED', 'Đã chiếu xong']];

export default function ShowtimeFormModal({ showtime: s, movies, rooms, onClose, onSaved }) {
  const toast = useToast();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const fd = new FormData(e.target);
    const payload = {
      movieId: Number(fd.get('movieId')), roomId: Number(fd.get('roomId')),
      startTime: fd.get('startTime') + ':00', basePrice: Number(fd.get('basePrice')), status: fd.get('status'),
    };
    try {
      if (s) await api.showtimes.update(s.id, payload); else await api.showtimes.create(payload);
      toast('ok', s ? 'Đã cập nhật suất chiếu' : 'Đã thêm suất chiếu');
      onSaved();
    } catch (e) { setErr(apiErrMsg(e)); } finally { setBusy(false); }
  }

  return (
    <Modal onClose={onClose}>
      <ModalHead title={s ? 'Sửa suất chiếu' : 'Thêm suất chiếu'} onClose={onClose} />
      <div className="modal-body">
        <form onSubmit={submit}>
          <div className="field"><label>Phim *</label>
            <select name="movieId" required defaultValue={s?.movieId}>
              {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </div>
          <div className="field"><label>Phòng chiếu *</label>
            <select name="roomId" required defaultValue={s?.roomId}>
              {rooms.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.screenType})</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="field"><label>Giờ bắt đầu *</label><input name="startTime" type="datetime-local" required defaultValue={toLocalInputValue(s?.startTime)} /></div>
            <div className="field"><label>Giá vé gốc *</label><input name="basePrice" type="number" min={0} step={1000} required defaultValue={s?.basePrice ?? ''} /></div>
          </div>
          <div className="field"><label>Trạng thái</label>
            <select name="status" defaultValue={s?.status || 'OPEN'}>
              {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <p className="hint">Giờ kết thúc được hệ thống tự tính = giờ bắt đầu + thời lượng phim + 15 phút dọn phòng.</p>
          {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
          <div className="modal-foot" style={{ padding: 0, marginTop: 18 }}>
            <button type="button" className="btn" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{s ? 'Lưu thay đổi' : 'Thêm suất chiếu'}</button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
