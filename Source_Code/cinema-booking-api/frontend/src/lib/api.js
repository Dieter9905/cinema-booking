/* Lớp gọi API cho FOYER. Mọi response backend đều bọc dạng { success, status, message, data, timestamp }. */
const API_BASE = '/api';

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message || ('Lỗi ' + status));
    this.status = status;
    this.data = data;
  }
}

function qs(params) {
  const parts = [];
  Object.keys(params || {}).forEach((k) => {
    const v = params[k];
    if (v === undefined || v === null || v === '') return;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  return parts.length ? '?' + parts.join('&') : '';
}

async function request(method, path, body) {
  const opts = { method, headers: {}, credentials: 'include' };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res, json;
  try {
    res = await fetch(API_BASE + path, opts);
  } catch {
    throw new ApiError(0, 'Không kết nối được tới server (API có đang chạy ở :8081 không?)', null);
  }
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok || (json && json.success === false)) {
    const msg = (json && json.message) || ('Lỗi ' + res.status);
    throw new ApiError(res.status, msg, json && json.data);
  }
  return json ? json.data : null;
}

export function apiErrMsg(e) {
  if (!(e instanceof ApiError)) return e?.message || 'Có lỗi xảy ra';
  let msg = e.message;
  if (e.data && typeof e.data === 'object') {
    const extra = Object.values(e.data).flat().join(', ');
    if (extra) msg += ' (' + extra + ')';
  }
  return msg;
}

export const api = {
  auth: {
    login: (username, password) => request('POST', '/auth/login', { username, password }),
    logout: () => request('POST', '/auth/logout'),
    me: () => request('GET', '/auth/me'),
  },
  movies: {
    list: (params = {}) => request('GET', '/movies' + qs(params)),
    get: (id) => request('GET', `/movies/${id}`),
    showtimes: (id, upcoming = true) => request('GET', `/movies/${id}/showtimes${qs({ upcoming })}`),
    create: (payload) => request('POST', '/movies', payload),
    update: (id, payload) => request('PUT', `/movies/${id}`, payload),
    changeStatus: (id, status) => request('PATCH', `/movies/${id}/status${qs({ status })}`),
    remove: (id) => request('DELETE', `/movies/${id}`),
  },
  showtimes: {
    list: (params = {}) => request('GET', '/showtimes' + qs(params)),
    get: (id) => request('GET', `/showtimes/${id}`),
    create: (payload) => request('POST', '/showtimes', payload),
    update: (id, payload) => request('PUT', `/showtimes/${id}`, payload),
    cancel: (id) => request('PATCH', `/showtimes/${id}/cancel`),
    remove: (id) => request('DELETE', `/showtimes/${id}`),
    tickets: (id) => request('GET', `/showtimes/${id}/tickets`),
  },
  rooms: {
    list: () => request('GET', '/rooms'),
    get: (id) => request('GET', `/rooms/${id}`),
  },
  genres: {
    list: () => request('GET', '/genres'),
  },
  customers: {
    list: () => request('GET', '/customers'),
    get: (id) => request('GET', `/customers/${id}`),
    create: (payload) => request('POST', '/customers', payload),
    update: (id, payload) => request('PUT', `/customers/${id}`, payload),
    remove: (id) => request('DELETE', `/customers/${id}`),
  },
  booking: {
    seatMap: (showtimeId) => request('GET', `/showtimes/${showtimeId}/seats`),
    hold: (showtimeId, payload) => request('POST', `/showtimes/${showtimeId}/hold`, payload),
    pay: (id) => request('POST', `/bookings/${id}/pay`),
    cancel: (id) => request('POST', `/bookings/${id}/cancel`),
    get: (id) => request('GET', `/bookings/${id}`),
    byCustomer: (customerId) => request('GET', '/bookings' + qs({ customerId })),
  },
  tickets: {
    checkin: (id) => request('PATCH', `/tickets/${id}/checkin`),
  },
  staff: {
    list: () => request('GET', '/staff'),
    create: (payload) => request('POST', '/staff', payload),
    remove: (id) => request('DELETE', `/staff/${id}`),
  },
};
