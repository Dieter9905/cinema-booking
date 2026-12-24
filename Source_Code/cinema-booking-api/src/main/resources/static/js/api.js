/* ============ Lớp gọi API cho CinemaBooking ============
 * Mọi response backend đều bọc dạng:
 *   { success, status, message, data, timestamp }
 * Lỗi cũng trả cùng dạng (success=false) kèm status HTTP tương ứng.
 */
const API_BASE = '/api';

class ApiError extends Error {
  constructor(status, message, data) {
    super(message || ('Lỗi ' + status));
    this.status = status;
    this.data = data;
  }
}

async function request(method, path, body) {
  const opts = { method, headers: {} };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res, json;
  try {
    res = await fetch(API_BASE + path, opts);
  } catch (e) {
    throw new ApiError(0, 'Không kết nối được tới server (API có đang chạy ở :8081 không?)', null);
  }
  try {
    json = await res.json();
  } catch (e) {
    json = null;
  }
  if (!res.ok || (json && json.success === false)) {
    const msg = (json && json.message) || ('Lỗi ' + res.status);
    throw new ApiError(res.status, msg, json && json.data);
  }
  return json ? json.data : null;
}

const api = {
  // ---- Auth (quản trị) ----
  auth: {
    login: (username, password) => request('POST', '/auth/login', { username, password }),
    logout: () => request('POST', '/auth/logout'),
    me: () => request('GET', '/auth/me'),
  },
  // ---- Movies ----
  movies: {
    list: (params = {}) => request('GET', '/movies' + qs(params)),
    get: (id) => request('GET', `/movies/${id}`),
    showtimes: (id, upcoming = true) => request('GET', `/movies/${id}/showtimes${qs({ upcoming })}`),
    create: (payload) => request('POST', '/movies', payload),
    update: (id, payload) => request('PUT', `/movies/${id}`, payload),
    changeStatus: (id, status) => request('PATCH', `/movies/${id}/status${qs({ status })}`),
    remove: (id) => request('DELETE', `/movies/${id}`),
  },
  // ---- Showtimes ----
  showtimes: {
    list: (params = {}) => request('GET', '/showtimes' + qs(params)),
    get: (id) => request('GET', `/showtimes/${id}`),
    create: (payload) => request('POST', '/showtimes', payload),
    update: (id, payload) => request('PUT', `/showtimes/${id}`, payload),
    cancel: (id) => request('PATCH', `/showtimes/${id}/cancel`),
    remove: (id) => request('DELETE', `/showtimes/${id}`),
    tickets: (id) => request('GET', `/showtimes/${id}/tickets`),
  },
  // ---- Rooms ----
  rooms: {
    list: () => request('GET', '/rooms'),
    get: (id) => request('GET', `/rooms/${id}`),
  },
  // ---- Genres ----
  genres: {
    list: () => request('GET', '/genres'),
  },
  // ---- Customers ----
  customers: {
    list: () => request('GET', '/customers'),
    get: (id) => request('GET', `/customers/${id}`),
    create: (payload) => request('POST', '/customers', payload),
  },
  // ---- Booking ----
  booking: {
    seatMap: (showtimeId) => request('GET', `/showtimes/${showtimeId}/seats`),
    hold: (showtimeId, payload) => request('POST', `/showtimes/${showtimeId}/hold`, payload),
    pay: (id) => request('POST', `/bookings/${id}/pay`),
    cancel: (id) => request('POST', `/bookings/${id}/cancel`),
    get: (id) => request('GET', `/bookings/${id}`),
    byCustomer: (customerId) => request('GET', '/bookings' + qs({ customerId })),
  },
  // ---- Tickets (check-in tại cửa) ----
  tickets: {
    checkin: (id) => request('PATCH', `/tickets/${id}/checkin`),
  },
  // ---- Staff (quản lý tài khoản nhân viên, chỉ ADMIN) ----
  staff: {
    list: () => request('GET', '/staff'),
    create: (payload) => request('POST', '/staff', payload),
    remove: (id) => request('DELETE', `/staff/${id}`),
  },
};

function qs(params) {
  const parts = [];
  Object.keys(params).forEach((k) => {
    const v = params[k];
    if (v === undefined || v === null || v === '') return;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  return parts.length ? '?' + parts.join('&') : '';
}
