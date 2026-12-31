import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { ROLE_BADGE, fmtDateTime } from '../../lib/format';
import StaffFormModal from './StaffFormModal';

export default function AdminStaff() {
  const toast = useToast();
  const confirm = useConfirm();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = () => { api.staff.list().then(setList).catch((e) => setErr(apiErrMsg(e))); };
  useEffect(load, []);

  async function remove(s) {
    const ok = await confirm('Xóa tài khoản nhân viên này?', 'Xóa');
    if (!ok) return;
    try { await api.staff.remove(s.id); toast('ok', 'Đã xóa nhân viên'); load(); } catch (e) { toast('err', apiErrMsg(e)); }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Nhân viên</h1><p className="subtitle">Quản lý tài khoản quản trị &amp; nhân viên quầy vé</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Thêm nhân viên</button>
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : list === null ? <LoadingState /> : !list.length ? (
        <EmptyState icon="user" text="Chưa có nhân viên nào." />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
          <tbody>
            {list.map((s) => {
              const r = ROLE_BADGE[s.role] || { cls: 'badge-gray', label: s.role };
              return (
                <tr key={s.id}>
                  <td><b>{s.username}</b></td>
                  <td>{s.fullName}</td>
                  <td><span className={`badge ${r.cls}`}>{r.label}</span></td>
                  <td>{s.createdAt ? fmtDateTime(s.createdAt) : '—'}</td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => remove(s)}>Xóa</button></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
      {showForm && <StaffFormModal onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </>
  );
}
