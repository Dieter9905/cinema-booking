import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, apiErrMsg } from '../lib/api';
import { BOOKING_STATUS, fmtDateTime, money, pad } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const toast = useToast();
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(null);
  const timerRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await api.booking.get(id);
      setB(data);
      setErr('');
      if (data.status === 'HOLDING' && data.remainingSeconds != null) setRemaining(data.remainingSeconds);
      else setRemaining(null);
    } catch (e) { setErr(apiErrMsg(e)); }
  }, [id]);

  useEffect(() => { setB(null); load(); }, [load]);

  useEffect(() => {
    clearInterval(timerRef.current);
    if (remaining === null) return;
    if (remaining <= 0) { load(); return; }
    timerRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) { clearInterval(timerRef.current); load(); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [remaining === null]); // eslint-disable-line react-hooks/exhaustive-deps

  if (err) return <EmptyState icon="alert" text={err}><Link className="btn" to="/">Về trang chủ</Link></EmptyState>;
  if (!b) return <LoadingState />;

  const s = BOOKING_STATUS[b.status] || { cls: 'badge-gray', label: b.status };
  const canPay = b.status === 'HOLDING' && (b.remainingSeconds === null || remaining > 0);
  const canCancel = b.status === 'HOLDING' || b.status === 'PAID';

  async function pay() {
    setBusy(true);
    try { await api.booking.pay(id); toast('ok', 'Thanh toán thành công'); await load(); }
    catch (e) { toast('err', apiErrMsg(e)); } finally { setBusy(false); }
  }
  async function cancel() {
    const ok = await confirm('Bạn chắc chắn muốn hủy đơn này? Ghế sẽ được trả lại.', 'Hủy đơn');
    if (!ok) return;
    try { await api.booking.cancel(id); toast('ok', 'Đã hủy đơn'); await load(); }
    catch (e) { toast('err', apiErrMsg(e)); }
  }

  return (
    <div className="booking-card">
      <div className="page-head" style={{ marginBottom: 10 }}><span className="code">#{b.bookingCode}</span><span className={`badge ${s.cls}`}>{s.label}</span></div>
      <div className="info-row"><span className="k">Phim</span><span>{b.movieTitle}</span></div>
      <div className="info-row"><span className="k">Phòng</span><span>{b.roomName}</span></div>
      <div className="info-row"><span className="k">Suất chiếu</span><span>{fmtDateTime(b.startTime)}</span></div>
      <div className="info-row"><span className="k">Khách hàng</span><span>{b.customerName || 'Khách vãng lai (mua tại quầy)'}</span></div>

      <div className="ticket-tear" />

      {b.status === 'HOLDING' && remaining !== null && (
        <div className="countdown">
          <div>Thời gian giữ ghế còn lại</div>
          <div className="timer">{pad(Math.floor(remaining / 60))}:{pad(remaining % 60)}</div>
        </div>
      )}

      <h3 style={{ marginTop: 18 }}>Danh sách vé</h3>
      {b.tickets.map((t) => (
        <div className="ticket-row" key={t.id}>
          <span>Ghế {t.seatCode} ({t.seatType}){t.checkedInAt ? <span style={{ color: 'var(--green)' }}> · ✓ đã vào rạp</span> : ''}</span>
          <span>{money(t.price)}</span>
        </div>
      ))}
      <div className="total-row"><span>Tổng tiền</span><span className="amt">{money(b.totalAmount)}</span></div>

      <div className="booking-actions">
        {canPay && <button className="btn btn-success btn-block" disabled={busy} onClick={pay}>Thanh toán ngay</button>}
        {canCancel && <button className={`btn btn-danger ${canPay ? '' : 'btn-block'}`} onClick={cancel}>{b.status === 'PAID' ? 'Hủy vé' : 'Hủy giữ ghế'}</button>}
      </div>
      <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={() => navigate('/')}>Về trang chủ</button>
    </div>
  );
}
