import { useState } from 'react';
import Modal, { ModalHead } from '../../components/Modal';
import { api, apiErrMsg } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export default function StaffFormModal({ onClose, onSaved }) {
  const toast = useToast();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const fd = new FormData(e.target);
    try {
      await api.staff.create({ username: fd.get('username'), password: fd.get('password'), fullName: fd.get('fullName'), role: fd.get('role') });
      toast('ok', 'Đã thêm nhân viên');
      onSaved();
    } catch (e) { setErr(apiErrMsg(e)); } finally { setBusy(false); }
  }

  return (
    <Modal onClose={onClose}>
      <ModalHead title="Thêm nhân viên" onClose={onClose} />
      <div className="modal-body">
        <form onSubmit={submit}>
          <div className="field"><label>Tên đăng nhập *</label><input name="username" required maxLength={50} /></div>
          <div className="field"><label>Mật khẩu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minLength={6} /></div>
          <div className="field"><label>Họ tên *</label><input name="fullName" required maxLength={100} /></div>
          <div className="field"><label>Vai trò *</label>
            <select name="role" defaultValue="STAFF"><option value="STAFF">Nhân viên</option><option value="ADMIN">Quản trị</option></select>
          </div>
          {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
          <div className="modal-foot" style={{ padding: 0, marginTop: 18 }}>
            <button type="button" className="btn" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>Thêm nhân viên</button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
