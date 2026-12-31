import { useEffect, useState } from 'react';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';

export default function AdminRooms() {
  const [rooms, setRooms] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => { api.rooms.list().then(setRooms).catch((e) => setErr(apiErrMsg(e))); }, []);

  return (
    <>
      <div className="page-head"><div><h1>Phòng chiếu</h1><p className="subtitle">Danh sách phòng chiếu trong hệ thống (chỉ xem)</p></div></div>
      {err ? <EmptyState icon="alert" text={err} /> : rooms === null ? <LoadingState /> : !rooms.length ? (
        <EmptyState icon="grid" text="Chưa có phòng chiếu nào." />
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Tên phòng</th><th>Loại màn hình</th><th>Số hàng</th><th>Ghế/hàng</th><th>Tổng ghế</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b></td><td>{r.screenType}</td><td>{r.totalRows}</td><td>{r.seatsPerRow}</td><td>{r.totalSeats ?? '—'}</td>
                <td><span className={`badge ${r.active ? 'badge-green' : 'badge-gray'}`}>{r.active ? 'Hoạt động' : 'Ngừng'}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
