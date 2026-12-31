import { useState } from 'react';
import Modal, { ModalHead } from './Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, apiErrMsg } from '../lib/api';

export default function AuthModal() {
  const { modal, closeModal, login } = useAuth();
  const [tab, setTab] = useState(modal?.mode || 'login');
  const toast = useToast();

  if (!modal) return null;
  const onSuccess = modal.onSuccess;

  return (
    <Modal onClose={closeModal}>
      <ModalHead title="Tài khoản" onClose={closeModal} />
      <div className="modal-body">
        <div className="tabs" style={{ marginBottom: 18 }}>
          <button type="button" className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Đăng nhập</button>
          <button type="button" className={`tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Đăng ký</button>
        </div>
        {tab === 'login'
          ? <LoginForm login={login} toast={toast} onDone={(freshUser) => { closeModal(); onSuccess?.(freshUser); }} />
          : <RegisterForm login={login} toast={toast} onDone={(freshUser) => { closeModal(); onSuccess?.(freshUser); }} />}
      </div>
    </Modal>
  );
}

function LoginForm({ login, toast, onDone }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const fd = new FormData(e.target);
    try {
      const u = await login(fd.get('username'), fd.get('password'));
      toast('ok', 'Xin chào ' + u.fullName);
      onDone(u);
    } catch (err) { setErr(apiErrMsg(err)); } finally { setBusy(false); }
  }
  return (
    <>
      <p className="modal-text">Nhân viên / quản trị đăng nhập bằng tên đăng nhập. Khách hàng đăng nhập bằng email.</p>
      <form onSubmit={submit}>
        <div className="field"><label>Tên đăng nhập hoặc email *</label><input name="username" required autoFocus /></div>
        <div className="field"><label>Mật khẩu *</label><input name="password" type="password" required /></div>
        {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>Đăng nhập</button>
      </form>
    </>
  );
}

function RegisterForm({ login, toast, onDone }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const fd = new FormData(e.target);
    const email = fd.get('email'), password = fd.get('password');
    try {
      await api.customers.create({ fullName: fd.get('fullName'), email, phone: fd.get('phone'), password });
      const u = await login(email, password);
      toast('ok', 'Đăng ký thành công, xin chào ' + u.fullName);
      onDone(u);
    } catch (err) { setErr(apiErrMsg(err)); } finally { setBusy(false); }
  }
  return (
    <>
      <p className="modal-text">Đăng ký tài khoản khách hàng để đặt vé và xem lịch sử đặt vé.</p>
      <form onSubmit={submit}>
        <div className="field"><label>Họ tên *</label><input name="fullName" required maxLength={100} /></div>
        <div className="field"><label>Email *</label><input name="email" type="email" required /></div>
        <div className="field"><label>Số điện thoại * (10 số, bắt đầu 0)</label><input name="phone" required pattern="0\d{9}" /></div>
        <div className="field"><label>Mật khẩu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minLength={6} /></div>
        {err && <div className="err" style={{ marginBottom: 10 }}>{err}</div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>Đăng ký &amp; đăng nhập</button>
      </form>
    </>
  );
}
