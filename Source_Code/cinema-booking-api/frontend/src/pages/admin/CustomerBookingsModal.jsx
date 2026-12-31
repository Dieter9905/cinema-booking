import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal, { ModalHead } from '../../components/Modal';
import { api, apiErrMsg } from '../../lib/api';
import { LoadingState, EmptyState } from '../../components/States';
import { BOOKING_STATUS, fmtDateTime, money } from '../../lib/format';

export default function CustomerBookingsModal({ customer, onClose }) {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.booking.byCustomer(customer.id).then(setList).catch((e) => setErr(apiErrMsg(e)));
  }, [customer.id]);

  return (
    <Modal onClose={onClose}>
      <ModalHead title={`Lịch sử vé — ${customer.fullName}`} onClose={onClose} />
      <div className="modal-body">
        <p className="modal-text" style={{ marginBottom: 14 }}>{customer.email} · {customer.phone}</p>
        {err ? <EmptyState icon="alert" text={err} /> : list === null ? <LoadingState /> : !list.length ? (
          <EmptyState icon="ticket" text="Khách hàng này chưa có đơn đặt vé nào." />
        ) : (
          <div className="booking-list">
            {list.map((b) => {
              const s = BOOKING_STATUS[b.status] || { cls: 'badge-gray', label: b.status };
              return (
                <div className="booking-list-item" key={b.id} onClick={() => { onClose(); navigate(`/booking/${b.id}`); }}>
                  <span className="left"><b>{b.movieTitle}</b><span>#{b.bookingCode} · {b.roomName} · {fmtDateTime(b.startTime)}</span></span>
                  <span className="right"><span className={`badge ${s.cls}`}>{s.label}</span><span className="amt">{money(b.totalAmount)}</span></span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
