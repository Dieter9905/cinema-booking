import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { fmtDateTime } from '../../lib/format';
import CustomerFormModal from './CustomerFormModal';
import CustomerBookingsModal from './CustomerBookingsModal';

export default function AdminCustomers() {
  const toast = useToast();
  const confirm = useConfirm();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState(undefined); // undefined = đóng, null = tạo mới, object = sửa
  const [viewing, setViewing] = useState(null);

  const load = () => { api.customers.list().then(setList).catch((e) => setErr(apiErrMsg(e))); };
  useEffect(load, []);

  async function remove(c) {
    const ok = await confirm(`Xóa khách hàng "${c.fullName}"?`, 'Xóa');
    if (!ok) return;
    try { await api.customers.remove(c.id); toast('ok', 'Đã xóa khách hàng'); load(); } catch (e) { toast('err', apiErrMsg(e)); }
  }

  const kw = keyword.trim().toLowerCase();
  const filtered = list && (kw ? list.filter((c) => (c.fullName + c.email + c.phone).toLowerCase().includes(kw)) : list);

  return (
    <>
      <div className="page-head">
        <div><h1>Khách hàng</h1><p className="subtitle">Danh sách khách hàng đã đăng ký &amp; lịch sử đặt vé</p></div>
        <button className="btn btn-primary" onClick={() => setEditing(null)}>+ Thêm khách hàng</button>
      </div>
      <div className="toolbar">
        <input placeholder="Tìm theo tên, email, số điện thoại..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>
      {err ? <EmptyState icon="alert" text={err} /> : filtered === null ? <LoadingState /> : !filtered.length ? (
        <EmptyState icon="user" text={kw ? 'Không tìm thấy khách hàng nào.' : 'Chưa có khách hàng nào.'} />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Họ tên</th><th>Email</th><th>Số điện thoại</th><th>Ngày đăng ký</th><th>Thao tác</th></tr></thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td><b>{c.fullName}</b></td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.createdAt ? fmtDateTime(c.createdAt) : '—'}</td>
                <td className="row-actions">
                  <button className="btn btn-sm" onClick={() => setViewing(c)}>Lịch sử vé</button>
                  <button className="btn btn-sm" onClick={() => setEditing(c)}>Sửa</button>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(c)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      {editing !== undefined && (
        <CustomerFormModal customer={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); load(); }} />
      )}
      {viewing && <CustomerBookingsModal customer={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
