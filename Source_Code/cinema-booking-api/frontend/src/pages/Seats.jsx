import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiError, api, apiErrMsg } from '../lib/api';
import { fmtDateTime, money } from '../lib/format';
import { LoadingState, EmptyState } from '../components/States';
import { useAuth, hasRole } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Seats() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const { user, requireLogin } = useAuth();
  const toast = useToast();

  const [map, setMap] = useState(null);
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState(new Map()); // code -> price
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    setMap(null); setErr(''); setSelected(new Map());
    api.booking.seatMap(showtimeId).then(setMap).catch((e) => setErr(apiErrMsg(e)));
  }, [showtimeId]);

  function toggleSeat(seat) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(seat.code)) next.delete(seat.code);
      else {
        if (next.size >= 8) { toast('warn', 'Mỗi lượt chỉ được giữ tối đa 8 ghế'); return prev; }
        next.set(seat.code, seat.price);
      }
      return next;
    });
  }

  async function doHold() {
    setHolding(true);
    const payload = { seats: [...selected.keys()] };
    try {
      const booking = await api.booking.hold(showtimeId, payload);
      toast('ok', 'Giữ ghế thành công, vui lòng thanh toán trong 5 phút');
      navigate(`/booking/${booking.id}`);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        toast('err', apiErrMsg(e));
        setHolding(false);
        return;
      }
      toast('err', apiErrMsg(e));
      setSelected((prev) => {
        const next = new Map(prev);
        (e.data?.conflictSeats || []).forEach((c) => next.delete(c));
        return next;
      });
      try { setMap(await api.booking.seatMap(showtimeId)); } catch { /* ignore */ }
      setHolding(false);
    }
  }

  function onHoldClick(freshUser) {
    const u = freshUser || user;
    if (!u) { requireLogin(onHoldClick); return; }
    doHold();
  }

  if (err) return <EmptyState icon="alert" text={err} />;
  if (!map) return <LoadingState />;

  const total = [...selected.values()].reduce((a, b) => a + b, 0);
  const priceChips = Object.entries(map.priceBySeatType || {});

  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }} onClick={() => navigate(-1)}>← Quay lại</button>
      {hasRole(user, 'STAFF', 'ADMIN') && (
        <div className="counter-banner">
          <span>Đang bán vé tại quầy — chọn ghế rồi thu tiền, không cần tài khoản khách hàng.</span>
        </div>
      )}
      <div className="page-head"><div><h1>Chọn ghế</h1><p className="subtitle">{map.movieTitle} · {fmtDateTime(map.startTime)}</p></div></div>
      <div style={{ marginBottom: 18 }}>
        {priceChips.map(([type, price]) => <span key={type} className="genre-tag">{type}: {money(price)}</span>)}
      </div>
      <div className="seat-page-grid">
        <div className="screen-shell">
          <div className="screen" />
          <div className="screen-label">Màn hình</div>
          <div className="seat-grid-wrap">
            {map.layout.map((row, i) => {
              const rowLabel = (row.find((c) => c) || {}).row || String.fromCharCode(65 + i);
              return (
                <div className="seat-row" key={i}>
                  <span className="row-label">{rowLabel}</span>
                  <span className="seat-cells">
                    {row.map((seat, j) => {
                      if (!seat) return <span className="seat-gap" key={j} />;
                      const isSelected = selected.has(seat.code);
                      const cls = ['seat', 'type-' + seat.seatType, isSelected ? 'selected' : 'st-' + seat.status].join(' ');
                      const disabled = seat.status !== 'AVAILABLE' && !isSelected;
                      return (
                        <button key={seat.code} className={cls} disabled={disabled} title={`${seat.seatTypeName} · ${money(seat.price)}`}
                          onClick={() => toggleSeat(seat)}>{seat.number}</button>
                      );
                    })}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="seat-legend">
            <span className="legend-swatch"><span className="legend-box" style={{ background: 'var(--wall)', border: '1.5px solid var(--frame-edge)' }} />Trống</span>
            <span className="legend-swatch"><span className="legend-box" style={{ background: 'var(--gold)' }} />Đang chọn</span>
            <span className="legend-swatch"><span className="legend-box" style={{ background: 'rgba(242,183,5,.3)', border: '1.5px solid var(--gold)' }} />Đang giữ</span>
            <span className="legend-swatch"><span className="legend-box" style={{ background: 'rgba(194,59,59,.25)', border: '1.5px solid var(--red)' }} />Đã đặt</span>
            <span className="legend-swatch"><span className="legend-box" style={{ background: 'var(--frame-edge)' }} />Ghế hỏng</span>
          </div>
        </div>
        <div className="seat-summary">
          <div className="showtime-brief"><b>{map.movieTitle}</b><br />{map.roomName} · {map.screenType}<br />{fmtDateTime(map.startTime)}</div>
          {selected.size ? [...selected.entries()].map(([code, price]) => (
            <div className="selected-seat-row" key={code}><span>{code}</span><span>{money(price)}</span></div>
          )) : <p style={{ color: 'var(--text-muted)', fontSize: '.84rem' }}>Chưa chọn ghế nào. Bấm vào ghế trống để chọn (tối đa 8 ghế).</p>}
          <div className="total-row"><span>Tổng cộng ({selected.size} ghế)</span><span className="amt">{money(total)}</span></div>
          <button className="btn btn-primary btn-block" disabled={!selected.size || holding} onClick={() => onHoldClick()}>
            {holding ? 'Đang xử lý...' : 'Giữ ghế & tiếp tục'}
          </button>
        </div>
      </div>
    </>
  );
}
