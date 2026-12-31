import { useState } from 'react';
import Modal, { ModalHead } from '../../components/Modal';
import { api, apiErrMsg } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

/** customer = null -> tạo mới; customer = {...} -> sửa thông tin (không đổi mật khẩu). */
export default function CustomerFormModal({ customer, onClose, onSaved }) {
  const toast = useToast();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = !!customer;

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const fd = new FormData(e.target);
    try {
      if (editing) {
        await api.customers.update(customer.id, { fullName: fd.get('fullName'), email: fd.get('email'), phone: fd.get('phone') });
        toast('ok', 'Đã cập nhật khách hàng');
      } else {
        await api.customers.create({
          fullName: fd.get('fullName'), email: fd.get('email'), phone: fd.get('phone'), password: fd.get('password'),
        });
        toast('ok', 'Đã thêm khách hàng');
      }
      onSaved();
    } catch (e) { setErr(apiErrMsg(e)); } finally { setBusy(false); }
  }

  return (
    <Modal onClose={onClose}>
      <ModalHead title={editing ? 'Sửa khách hàng' : 'Thêm khách hàng'} onClose={onClose} />
      <div className="modal-body">
        <form onSubmit={submit}>
          <div className="field"><label>Họ tên *</label><input name="fullName" required maxLength={100} defaultValue={customer?.fullName} /></div>
          <div className="field"><label>Email *</label><input name="email" type="email" required defaultValue={customer?.email} /></div>
          <div className="field"><label>Số điện thoại * (10 số, bắt đầu 0)</label><input name="phone" required pattern="0\d{9}" defaultValue={customer?.phone} /></div>
          {!editing && (
            <div className="field"><label>Mật khẩu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minLength={6} /></div>
          )}
          {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
          <div className="modal-foot" style={{ padding: 0, marginTop: 18 }}>
            <button type="button" className="btn" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{editing ? 'Lưu thay đổi' : 'Thêm khách hàng'}</button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
