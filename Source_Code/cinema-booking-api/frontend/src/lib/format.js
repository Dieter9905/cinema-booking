export const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export function pad(n) {
  return String(n).padStart(2, '0');
}

export function money(n) {
  if (n === null || n === undefined) return '0đ';
  return Number(n).toLocaleString('vi-VN') + 'đ';
}

function parseDT(iso) {
  if (!iso) return null;
  const [d, t] = iso.split('T');
  const [y, mo, da] = d.split('-').map(Number);
  const [hh, mm] = (t || '00:00').split(':').map(Number);
  return { y, mo, da, hh, mm };
}

export function fmtDateTime(iso) {
  const p = parseDT(iso);
  if (!p) return '—';
  return `${pad(p.hh)}:${pad(p.mm)} ${pad(p.da)}/${pad(p.mo)}/${p.y}`;
}

export function fmtTime(iso) {
  const p = parseDT(iso);
  return p ? `${pad(p.hh)}:${pad(p.mm)}` : '—';
}

export function fmtDateLabel(dateStr) {
  const [y, mo, da] = dateStr.split('-').map(Number);
  const dt = new Date(y, mo - 1, da);
  return { weekday: WEEKDAYS[dt.getDay()], short: `${pad(da)}/${pad(mo)}` };
}

export function toLocalInputValue(iso) {
  if (!iso) return '';
  return iso.slice(0, 16);
}

export const MOVIE_STATUS = {
  NOW_SHOWING: { cls: 'badge-green', label: 'Đang chiếu' },
  COMING_SOON: { cls: 'badge-gold', label: 'Sắp chiếu' },
  STOPPED: { cls: 'badge-gray', label: 'Ngừng chiếu' },
};

export const BOOKING_STATUS = {
  HOLDING: { cls: 'badge-gold', label: 'Đang giữ ghế' },
  PAID: { cls: 'badge-green', label: 'Đã thanh toán' },
  CANCELLED: { cls: 'badge-red', label: 'Đã hủy' },
  EXPIRED: { cls: 'badge-gray', label: 'Hết hạn' },
};

export const SHOWTIME_STATUS = {
  OPEN: { cls: 'badge-green', label: 'Đang mở bán' },
  CANCELLED: { cls: 'badge-red', label: 'Đã hủy' },
  FINISHED: { cls: 'badge-gray', label: 'Đã chiếu xong' },
};

export const ROLE_BADGE = {
  ADMIN: { cls: 'badge-gold', label: 'Quản trị' },
  STAFF: { cls: 'badge-blue', label: 'Nhân viên' },
  CUSTOMER: { cls: 'badge-green', label: 'Khách hàng' },
};
