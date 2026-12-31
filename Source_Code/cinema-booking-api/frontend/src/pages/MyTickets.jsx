import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiErrMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { BOOKING_STATUS, fmtDateTime, money } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';

export default function MyTickets() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => { api.booking.byCustomer().then(setList).catch((e) => setErr(apiErrMsg(e))); }, []);

  return (
    <>
      <div className="page-head"><div><h1>Vé của tôi</h1><p className="subtitle">Khách hàng: {user.fullName}</p></div></div>
      {err ? <EmptyState icon="alert" text={err} /> : list === null ? <LoadingState /> : !list.length ? (
        <EmptyState icon="ticket" text="Bạn chưa có đơn đặt vé nào."><button className="btn" onClick={() => navigate('/')}>Đặt vé ngay</button></EmptyState>
      ) : (
        <div className="booking-list">
          {list.map((b) => {
            const s = BOOKING_STATUS[b.status] || { cls: 'badge-gray', label: b.status };
            return (
              <div className="booking-list-item" key={b.id} onClick={() => navigate(`/booking/${b.id}`)}>
                <span className="left"><b>{b.movieTitle}</b><span>#{b.bookingCode} · {b.roomName} · {fmtDateTime(b.startTime)}</span></span>
                <span className="right"><span className={`badge ${s.cls}`}>{s.label}</span><span className="amt">{money(b.totalAmount)}</span></span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
