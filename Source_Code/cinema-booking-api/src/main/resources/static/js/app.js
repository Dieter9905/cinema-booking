/* ============ CinemaBooking SPA (vanilla JS, hash router) ============ */

/* ---------------- Helpers ---------------- */
const $app = document.getElementById('app');
const $modalRoot = document.getElementById('modalRoot');
const $toastRoot = document.getElementById('toastRoot');

function h(s) {
  return (s === null || s === undefined ? '' : String(s))
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function money(n) {
  if (n === null || n === undefined) return '0đ';
  return Number(n).toLocaleString('vi-VN') + 'đ';
}
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
function parseDT(iso) {
  if (!iso) return null;
  const [d, t] = iso.split('T');
  const [y, mo, da] = d.split('-').map(Number);
  const [hh, mm] = (t || '00:00').split(':').map(Number);
  return { y, mo, da, hh, mm, jsDate: new Date(y, mo - 1, da, hh, mm) };
}
function fmtDateTime(iso) {
  const p = parseDT(iso);
  if (!p) return '—';
  return `${pad(p.hh)}:${pad(p.mm)} ${pad(p.da)}/${pad(p.mo)}/${p.y}`;
}
function fmtDateLabel(dateStr) {
  const [y, mo, da] = dateStr.split('-').map(Number);
  const dt = new Date(y, mo - 1, da);
  return { weekday: WEEKDAYS[dt.getDay()], short: `${pad(da)}/${pad(mo)}` };
}
function fmtTime(iso) {
  const p = parseDT(iso);
  return p ? `${pad(p.hh)}:${pad(p.mm)}` : '—';
}
function pad(n) { return String(n).padStart(2, '0'); }

function toast(type, msg) {
  const div = document.createElement('div');
  div.className = 'toast ' + (type || '');
  div.textContent = msg;
  $toastRoot.appendChild(div);
  setTimeout(() => div.remove(), 4200);
}
function apiErrMsg(e) {
  if (!(e instanceof ApiError)) return e.message || 'Có lỗi xảy ra';
  let msg = e.message;
  if (e.data && typeof e.data === 'object') {
    const extra = Object.values(e.data).flat().join(', ');
    if (extra) msg += ' (' + extra + ')';
  }
  return msg;
}

function openModal(html, opts = {}) {
  $modalRoot.innerHTML = `<div class="modal-box ${opts.small ? 'modal-sm' : ''}">${html}</div>`;
  $modalRoot.hidden = false;
  $modalRoot.onclick = (e) => { if (e.target === $modalRoot) closeModal(); };
}
function closeModal() {
  $modalRoot.hidden = true;
  $modalRoot.innerHTML = '';
}
function confirmModal(message, confirmLabel = 'Xác nhận') {
  return new Promise((resolve) => {
    openModal(`
      <div class="modal-head"><h3>Xác nhận</h3><button class="modal-close" data-act="no">×</button></div>
      <div class="modal-body"><p class="modal-text">${h(message)}</p></div>
      <div class="modal-foot">
        <button class="btn" data-act="no">Hủy</button>
        <button class="btn btn-danger" data-act="yes">${h(confirmLabel)}</button>
      </div>`, { small: true });
    $modalRoot.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      const yes = b.dataset.act === 'yes';
      closeModal();
      resolve(yes);
    }));
  });
}

/* ---------------- Customer session (localStorage) ---------------- */
const SESSION_KEY = 'cb_customer';
function getCustomer() { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } }
function setCustomer(c) { localStorage.setItem(SESSION_KEY, JSON.stringify(c)); renderCustomerSlot(); }
function clearCustomer() { localStorage.removeItem(SESSION_KEY); renderCustomerSlot(); }

function renderCustomerSlot() {
  const slot = document.getElementById('customerSlot');
  const c = getCustomer();
  if (!c) {
    slot.innerHTML = `<button class="btn-login" id="btnPickCustomer">Chọn khách hàng</button>`;
    document.getElementById('btnPickCustomer').addEventListener('click', () => openCustomerPicker());
    return;
  }
  slot.innerHTML = `
    <div class="chip-customer" id="chipCustomer">
      <span class="chip-avatar">${h(c.fullName.charAt(0).toUpperCase())}</span>
      <span>${h(c.fullName)}</span>
    </div>`;
  document.getElementById('chipCustomer').addEventListener('click', () => openCustomerPicker());
}

function openCustomerPicker() {
  renderPickerModal();
  loadPickerList();
}
function renderPickerModal() {
  const c = getCustomer();
  openModal(`
    <div class="modal-head"><h3>Tài khoản khách hàng</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      ${c ? `<p class="modal-text">Đang đăng nhập: <b>${h(c.fullName)}</b> (${h(c.email)})</p>
             <button class="btn btn-block" id="btnLogout" style="margin-bottom:14px">Đăng xuất</button>
             <div class="divider-text">hoặc chuyển khách hàng khác</div>` : `<p class="modal-text">Chọn khách hàng có sẵn hoặc đăng ký mới để đặt vé / xem lịch sử.</p>`}
      <div id="pickerList" class="customer-picker-list"><div class="loading-state"><div class="spinner"></div>Đang tải...</div></div>
      <div class="divider-text">đăng ký khách hàng mới</div>
      <form id="newCustomerForm">
        <div class="field"><label>Họ tên *</label><input name="fullName" required maxlength="100"></div>
        <div class="field"><label>Email *</label><input name="email" type="email" required></div>
        <div class="field"><label>Số điện thoại * (10 số, bắt đầu 0)</label><input name="phone" required pattern="0\\d{9}"></div>
        <button class="btn btn-primary btn-block" type="submit">Đăng ký & đăng nhập</button>
      </form>
    </div>`, {});
  $modalRoot.querySelector('[data-close]').addEventListener('click', closeModal);
  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) logoutBtn.addEventListener('click', () => { clearCustomer(); closeModal(); toast('ok', 'Đã đăng xuất'); });
  document.getElementById('newCustomerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const created = await api.customers.create({ fullName: fd.get('fullName'), email: fd.get('email'), phone: fd.get('phone') });
      setCustomer(created);
      closeModal();
      toast('ok', 'Đăng ký thành công, xin chào ' + created.fullName);
    } catch (err) { toast('err', apiErrMsg(err)); }
  });
}
async function loadPickerList() {
  const box = document.getElementById('pickerList');
  try {
    const list = await api.customers.list();
    if (!list.length) { box.innerHTML = `<p class="modal-text">Chưa có khách hàng nào.</p>`; return; }
    box.innerHTML = list.map((c) => `
      <div class="customer-picker-item" data-id="${c.id}">
        <span>${h(c.fullName)}<br><span style="color:var(--text-muted);font-size:.76rem">${h(c.email)} · ${h(c.phone)}</span></span>
        <span class="btn btn-sm">Chọn</span>
      </div>`).join('');
    box.querySelectorAll('.customer-picker-item').forEach((row) => row.addEventListener('click', () => {
      const c = list.find((x) => String(x.id) === row.dataset.id);
      setCustomer(c);
      closeModal();
      toast('ok', 'Xin chào ' + c.fullName);
    }));
  } catch (err) { box.innerHTML = `<p class="err">${h(apiErrMsg(err))}</p>`; }
}

/* ---------------- Admin session (server-side, cookie-based) ---------------- */
let adminInfo = null;
const ADMIN_ROUTE_PREFIX = '/admin';

function renderAdminSlot() {
  const slot = document.getElementById('adminSlot');
  const dropdown = document.getElementById('adminNavDropdown');
  dropdown.hidden = !adminInfo;
  if (!adminInfo) {
    slot.innerHTML = `<button class="btn-admin-login" id="btnAdminLogin">🔒 Quản trị</button>`;
    document.getElementById('btnAdminLogin').addEventListener('click', () => openAdminLoginModal());
    return;
  }
  slot.innerHTML = `<div class="chip-admin" id="chipAdmin"><span class="chip-avatar">${h(adminInfo.fullName.charAt(0).toUpperCase())}</span><span>${h(adminInfo.fullName)}</span></div>`;
  document.getElementById('chipAdmin').addEventListener('click', async () => {
    const ok = await confirmModal('Đăng xuất khỏi tài khoản quản trị "' + adminInfo.fullName + '"?', 'Đăng xuất');
    if (!ok) return;
    try { await api.auth.logout(); } catch {}
    adminInfo = null;
    renderAdminSlot();
    toast('ok', 'Đã đăng xuất quản trị');
    if (currentPath().startsWith(ADMIN_ROUTE_PREFIX)) location.hash = '#/';
  });
}

function openAdminLoginModal() {
  openModal(`
    <div class="modal-head"><h3>Đăng nhập quản trị</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      <p class="modal-text">Chỉ nhân viên rạp mới được thêm/sửa/xóa phim &amp; suất chiếu.</p>
      <form id="adminLoginForm">
        <div class="field"><label>Tên đăng nhập *</label><input name="username" required autofocus></div>
        <div class="field"><label>Mật khẩu *</label><input name="password" type="password" required></div>
        <div id="adminLoginErr" class="err" style="margin-bottom:10px"></div>
        <button class="btn btn-primary btn-block" type="submit">Đăng nhập</button>
      </form>
    </div>`, { small: true });
  $modalRoot.querySelector('[data-close]').addEventListener('click', closeModal);
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const errBox = document.getElementById('adminLoginErr');
    errBox.textContent = '';
    try {
      adminInfo = await api.auth.login(fd.get('username'), fd.get('password'));
      renderAdminSlot();
      closeModal();
      toast('ok', 'Xin chào ' + adminInfo.fullName);
    } catch (err) { errBox.textContent = apiErrMsg(err); }
  });
}

/** Admin CRUD actions dùng hàm này thay vì toast thường, để tự động đăng xuất khi phiên hết hạn (401/403). */
function handleAuthError(err) {
  toast('err', apiErrMsg(err));
  if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
    adminInfo = null;
    renderAdminSlot();
    if (currentPath().startsWith(ADMIN_ROUTE_PREFIX)) location.hash = '#/';
  }
}

async function checkAdminSession() {
  try { adminInfo = await api.auth.me(); } catch { adminInfo = null; }
  renderAdminSlot();
}

/* ---------------- Router ---------------- */
const routes = [
  { re: /^\/$/, view: viewHome },
  { re: /^\/movie\/(\d+)$/, view: viewMovieDetail },
  { re: /^\/seats\/(\d+)$/, view: viewSeats },
  { re: /^\/booking\/(\d+)$/, view: viewBookingDetail },
  { re: /^\/my-tickets$/, view: viewMyTickets },
  { re: /^\/admin\/movies$/, view: viewAdminMovies },
  { re: /^\/admin\/showtimes$/, view: viewAdminShowtimes },
  { re: /^\/admin\/rooms$/, view: viewAdminRooms },
];

function currentPath() {
  return location.hash.slice(1) || '/';
}
function router() {
  const path = currentPath();
  if (path.startsWith(ADMIN_ROUTE_PREFIX) && !adminInfo) {
    toast('warn', 'Vui lòng đăng nhập quản trị để truy cập trang này');
    location.hash = '#/';
    openAdminLoginModal();
    return;
  }
  document.querySelectorAll('.main-nav a[data-route]').forEach((a) => a.classList.toggle('active', a.dataset.route === path));
  document.getElementById('mainNav').classList.remove('open');
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      window.scrollTo(0, 0);
      r.view(...m.slice(1));
      return;
    }
  }
  $app.innerHTML = emptyState('🤷', 'Không tìm thấy trang', '<a class="btn" href="#/">Về trang chủ</a>');
}
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', async () => {
  renderCustomerSlot();
  document.getElementById('hamburgerBtn').addEventListener('click', () => document.getElementById('mainNav').classList.toggle('open'));
  document.querySelectorAll('.nav-dropdown-btn').forEach((btn) => btn.addEventListener('click', () => btn.parentElement.classList.toggle('open')));
  await checkAdminSession();
  router();
});

function loadingState() { return `<div class="loading-state"><div class="spinner"></div>Đang tải dữ liệu...</div>`; }
function emptyState(emoji, text, extraHtml) {
  return `<div class="empty-state"><div class="emoji">${emoji}</div><p>${text}</p>${extraHtml || ''}</div>`;
}

/* ================= VIEW: Trang chủ ================= */
let homeState = { status: 'NOW_SHOWING', keyword: '', genreId: '' };
async function viewHome() {
  $app.innerHTML = `
    <div class="page-head">
      <div><h1>Phim đang chiếu &amp; sắp chiếu</h1><p class="subtitle">Chọn phim để xem lịch chiếu và đặt vé</p></div>
    </div>
    <div class="toolbar">
      <div class="tabs" id="statusTabs">
        <button class="tab ${homeState.status === 'NOW_SHOWING' ? 'active' : ''}" data-status="NOW_SHOWING">Đang chiếu</button>
        <button class="tab ${homeState.status === 'COMING_SOON' ? 'active' : ''}" data-status="COMING_SOON">Sắp chiếu</button>
        <button class="tab ${homeState.status === '' ? 'active' : ''}" data-status="">Tất cả</button>
      </div>
      <input class="grow" id="movieSearch" placeholder="Tìm theo tên phim / đạo diễn..." value="${h(homeState.keyword)}">
      <select id="genreFilter"><option value="">Tất cả thể loại</option></select>
    </div>
    <div id="movieList">${loadingState()}</div>`;

  document.querySelectorAll('#statusTabs .tab').forEach((t) => t.addEventListener('click', () => {
    homeState.status = t.dataset.status;
    loadMovieList();
    document.querySelectorAll('#statusTabs .tab').forEach((x) => x.classList.toggle('active', x === t));
  }));
  let searchTimer;
  document.getElementById('movieSearch').addEventListener('input', (e) => {
    homeState.keyword = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadMovieList, 350);
  });
  document.getElementById('genreFilter').addEventListener('change', (e) => { homeState.genreId = e.target.value; loadMovieList(); });

  try {
    const genres = await api.genres.list();
    const sel = document.getElementById('genreFilter');
    genres.forEach((g) => sel.insertAdjacentHTML('beforeend', `<option value="${g.id}">${h(g.name)}</option>`));
    sel.value = homeState.genreId;
  } catch {}
  loadMovieList();
}
async function loadMovieList() {
  const box = document.getElementById('movieList');
  if (!box) return;
  box.innerHTML = loadingState();
  try {
    const movies = await api.movies.list({ keyword: homeState.keyword, status: homeState.status || undefined, genreId: homeState.genreId || undefined });
    if (!movies.length) { box.innerHTML = emptyState('🎞️', 'Không có phim nào phù hợp'); return; }
    box.innerHTML = `<div class="movie-grid">${movies.map(movieCardHtml).join('')}</div>`;
    box.querySelectorAll('.movie-card').forEach((c) => c.addEventListener('click', () => location.hash = '#/movie/' + c.dataset.id));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}
function movieCardHtml(m) {
  const statusMap = { NOW_SHOWING: ['badge-green', 'Đang chiếu'], COMING_SOON: ['badge-gold', 'Sắp chiếu'], STOPPED: ['badge-gray', 'Ngừng chiếu'] };
  const [cls, label] = statusMap[m.status] || ['badge-gray', m.status];
  const poster = m.posterUrl ? `style="background-image:url('${h(m.posterUrl)}')"` : '';
  return `
    <div class="movie-card" data-id="${m.id}">
      <div class="movie-poster" ${poster}>
        <span class="badge ${cls}">${label}</span>
        ${m.posterUrl ? '' : '🎬'}
      </div>
      <div class="movie-card-body">
        <div class="movie-card-title">${h(m.title)}</div>
        <div class="movie-meta">${h(m.ageRating || '')} ${m.durationMin ? '· ' + m.durationMin + ' phút' : ''}</div>
        <div class="movie-meta">${(m.genres || []).map((g) => g.name).join(', ')}</div>
      </div>
    </div>`;
}

/* ================= VIEW: Chi tiết phim ================= */
async function viewMovieDetail(id) {
  $app.innerHTML = loadingState();
  let movie, schedule;
  try {
    movie = await api.movies.get(id);
    schedule = await api.movies.showtimes(id, true);
  } catch (err) { $app.innerHTML = emptyState('⚠️', h(apiErrMsg(err)), '<a class="btn" href="#/">Về trang chủ</a>'); return; }

  const dates = Object.keys(schedule).sort();
  const statusMap = { NOW_SHOWING: ['badge-green', 'Đang chiếu'], COMING_SOON: ['badge-gold', 'Sắp chiếu'], STOPPED: ['badge-gray', 'Ngừng chiếu'] };
  const [cls, label] = statusMap[movie.status] || ['badge-gray', movie.status];

  $app.innerHTML = `
    <a href="#/" class="btn btn-ghost btn-sm" style="margin-bottom:16px">← Danh sách phim</a>
    <div class="movie-detail">
      <div class="poster">${movie.posterUrl ? `<img src="${h(movie.posterUrl)}" alt="">` : `<div class="movie-poster" style="aspect-ratio:2/3;border-radius:16px">🎬</div>`}</div>
      <div>
        <span class="badge ${cls}">${label}</span>
        <h1 style="margin-top:10px">${h(movie.title)}</h1>
        <div style="margin:8px 0">${(movie.genres || []).map((g) => `<span class="genre-tag">${h(g.name)}</span>`).join('')}</div>
        <div class="info-row"><span class="k">Đạo diễn</span><span>${h(movie.director || '—')}</span></div>
        <div class="info-row"><span class="k">Thời lượng</span><span>${movie.durationMin ? movie.durationMin + ' phút' : '—'}</span></div>
        <div class="info-row"><span class="k">Phân loại</span><span>${h(movie.ageRating || '—')}</span></div>
        <div class="info-row"><span class="k">Khởi chiếu</span><span>${movie.releaseDate || '—'}</span></div>
        <p style="margin-top:14px;color:var(--text-muted)">${h(movie.description || 'Chưa có mô tả.')}</p>

        <h3 style="margin-top:24px">Lịch chiếu</h3>
        ${dates.length === 0 ? emptyState('🗓️', 'Hiện chưa có suất chiếu nào sắp tới.') : `
          <div class="date-tabs" id="dateTabs">
            ${dates.map((d, i) => { const lbl = fmtDateLabel(d); return `<div class="date-tab ${i === 0 ? 'active' : ''}" data-date="${d}"><span class="d">${lbl.short}</span>${lbl.weekday}</div>`; }).join('')}
          </div>
          <div class="showtime-list" id="showtimeList"></div>`}
      </div>
    </div>`;

  if (dates.length) {
    const renderShowtimes = (d) => {
      const list = schedule[d] || [];
      document.getElementById('showtimeList').innerHTML = list.map((s) => {
        const disabled = s.status !== 'OPEN' || (s.availableSeats !== null && s.availableSeats <= 0);
        return `<button class="showtime-chip ${disabled ? 'disabled' : ''}" ${disabled ? 'disabled' : ''} data-id="${s.id}">
          <span class="time">${fmtTime(s.startTime)}</span>
          <span class="room">${h(s.roomName)} · ${h(s.screenType)}</span>
          <span class="room">${disabled ? (s.status !== 'OPEN' ? 'Đã hủy' : 'Hết ghế') : (s.availableSeats + ' ghế trống')}</span>
        </button>`;
      }).join('') || emptyState('🗓️', 'Không có suất trong ngày này');
      document.querySelectorAll('#showtimeList .showtime-chip:not(.disabled)').forEach((b) => b.addEventListener('click', () => location.hash = '#/seats/' + b.dataset.id));
    };
    document.querySelectorAll('#dateTabs .date-tab').forEach((t) => t.addEventListener('click', () => {
      document.querySelectorAll('#dateTabs .date-tab').forEach((x) => x.classList.toggle('active', x === t));
      renderShowtimes(t.dataset.date);
    }));
    renderShowtimes(dates[0]);
  }
}

/* ================= VIEW: Sơ đồ ghế ================= */
async function viewSeats(showtimeId) {
  $app.innerHTML = loadingState();
  let map;
  try { map = await api.booking.seatMap(showtimeId); }
  catch (err) { $app.innerHTML = emptyState('⚠️', h(apiErrMsg(err)), '<a class="btn" href="#/">Về trang chủ</a>'); return; }

  const selected = new Map(); // code -> price

  function renderGrid() {
    const rowsHtml = map.layout.map((row, i) => {
      const rowLabel = (row.find((c) => c) || {}).row || String.fromCharCode(65 + i);
      const cells = row.map((seat) => {
        if (!seat) return `<span class="seat-gap"></span>`;
        const isSelected = selected.has(seat.code);
        const cls = ['seat', 'type-' + seat.seatType, isSelected ? 'selected' : 'st-' + seat.status];
        const disabled = seat.status !== 'AVAILABLE' && !isSelected;
        return `<button class="${cls.join(' ')}" ${disabled ? 'disabled' : ''} data-code="${seat.code}" data-price="${seat.price}" title="${h(seat.seatTypeName)} · ${money(seat.price)}">${seat.number}</button>`;
      }).join('');
      return `<div class="seat-row"><span class="row-label">${rowLabel}</span><span class="seat-cells">${cells}</span></div>`;
    }).join('');

    document.getElementById('seatGrid').innerHTML = rowsHtml;
    document.querySelectorAll('#seatGrid .seat:not([disabled]), #seatGrid .seat.selected').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.code;
        if (selected.has(code)) {
          selected.delete(code);
        } else {
          if (selected.size >= 8) { toast('warn', 'Mỗi lượt chỉ được giữ tối đa 8 ghế'); return; }
          selected.set(code, Number(btn.dataset.price));
        }
        renderGrid();
        renderSummary();
      });
    });
  }

  function renderSummary() {
    const box = document.getElementById('seatSummary');
    const total = [...selected.values()].reduce((a, b) => a + b, 0);
    const rows = [...selected.entries()].map(([code, price]) => `<div class="selected-seat-row"><span>${h(code)}</span><span>${money(price)}</span></div>`).join('');
    box.innerHTML = `
      <div class="showtime-brief">
        <b>${h(map.movieTitle)}</b><br>
        ${h(map.roomName)} · ${h(map.screenType)}<br>
        ${fmtDateTime(map.startTime)}
      </div>
      ${selected.size ? rows : `<p style="color:var(--text-muted);font-size:.84rem">Chưa chọn ghế nào. Bấm vào ghế trống để chọn (tối đa 8 ghế).</p>`}
      <div class="total-row"><span>Tổng cộng (${selected.size} ghế)</span><span class="amt">${money(total)}</span></div>
      <button class="btn btn-primary btn-block" id="btnHold" ${selected.size ? '' : 'disabled'}>Giữ ghế &amp; tiếp tục</button>
    `;
    document.getElementById('btnHold').addEventListener('click', onHoldClick);
  }

  async function onHoldClick() {
    let cust = getCustomer();
    if (!cust) {
      toast('warn', 'Vui lòng chọn khách hàng trước khi đặt vé');
      openCustomerPicker();
      return;
    }
    const btn = document.getElementById('btnHold');
    btn.disabled = true; btn.textContent = 'Đang xử lý...';
    try {
      const booking = await api.booking.hold(showtimeId, { customerId: cust.id, seats: [...selected.keys()] });
      toast('ok', 'Giữ ghế thành công, vui lòng thanh toán trong 5 phút');
      location.hash = '#/booking/' + booking.id;
    } catch (err) {
      toast('err', apiErrMsg(err));
      if (err.data && err.data.conflictSeats) {
        err.data.conflictSeats.forEach((c) => selected.delete(c));
      }
      try { map = await api.booking.seatMap(showtimeId); } catch {}
      renderGrid(); renderSummary();
      btn.disabled = false;
    }
  }

  const priceChips = Object.entries(map.priceBySeatType || {}).map(([type, price]) => `<span class="genre-tag">${h(type)}: ${money(price)}</span>`).join('');

  $app.innerHTML = `
    <button type="button" class="btn btn-ghost btn-sm" style="margin-bottom:16px" id="btnBackFromSeats">← Quay lại</button>
    <div class="page-head"><div><h1>Chọn ghế</h1><p class="subtitle">${h(map.movieTitle)} · ${fmtDateTime(map.startTime)}</p></div></div>
    <div style="margin-bottom:18px">${priceChips}</div>
    <div class="seat-page-grid">
      <div class="screen-shell">
        <div class="screen"></div>
        <div class="screen-label">Màn hình</div>
        <div class="seat-grid-wrap" id="seatGrid"></div>
        <div class="seat-legend">
          <span class="legend-swatch"><span class="legend-box" style="background:var(--bg);border:1.5px solid var(--border-light)"></span>Trống</span>
          <span class="legend-swatch"><span class="legend-box" style="background:var(--gold)"></span>Đang chọn</span>
          <span class="legend-swatch"><span class="legend-box" style="background:rgba(242,183,5,.3);border:1.5px solid var(--warning)"></span>Đang giữ</span>
          <span class="legend-swatch"><span class="legend-box" style="background:rgba(228,52,79,.25);border:1.5px solid var(--danger)"></span>Đã đặt</span>
          <span class="legend-swatch"><span class="legend-box" style="background:var(--inactive)"></span>Ghế hỏng</span>
        </div>
      </div>
      <div class="seat-summary" id="seatSummary"></div>
    </div>`;
  renderGrid();
  renderSummary();
  document.getElementById('btnBackFromSeats').addEventListener('click', () => history.back());
}

/* ================= VIEW: Chi tiết đơn đặt vé ================= */
let bookingTimer = null;
async function viewBookingDetail(id) {
  clearInterval(bookingTimer);
  $app.innerHTML = loadingState();
  await renderBooking(id);
}
async function renderBooking(id) {
  let b;
  try { b = await api.booking.get(id); }
  catch (err) { $app.innerHTML = emptyState('⚠️', h(apiErrMsg(err)), '<a class="btn" href="#/">Về trang chủ</a>'); return; }

  const statusMap = { HOLDING: ['badge-gold', 'Đang giữ ghế'], PAID: ['badge-green', 'Đã thanh toán'], CANCELLED: ['badge-red', 'Đã hủy'], EXPIRED: ['badge-gray', 'Hết hạn'] };
  const [cls, label] = statusMap[b.status] || ['badge-gray', b.status];
  const canPay = b.status === 'HOLDING' && (b.remainingSeconds === null || b.remainingSeconds > 0);
  const canCancel = b.status === 'HOLDING' || b.status === 'PAID';

  $app.innerHTML = `
    <div class="booking-card">
      <div class="page-head" style="margin-bottom:10px"><span class="code">#${h(b.bookingCode)}</span><span class="badge ${cls}">${label}</span></div>
      <div class="info-row"><span class="k">Phim</span><span>${h(b.movieTitle)}</span></div>
      <div class="info-row"><span class="k">Phòng</span><span>${h(b.roomName)}</span></div>
      <div class="info-row"><span class="k">Suất chiếu</span><span>${fmtDateTime(b.startTime)}</span></div>
      <div class="info-row"><span class="k">Khách hàng</span><span>${h(b.customerName)}</span></div>

      ${b.status === 'HOLDING' ? `<div class="countdown"><div>Thời gian giữ ghế còn lại</div><div class="timer" id="countdownTimer">--:--</div></div>` : ''}

      <h3 style="margin-top:18px">Danh sách vé</h3>
      ${b.tickets.map((t) => `<div class="ticket-row"><span>Ghế ${h(t.seatCode)} (${h(t.seatType)})</span><span>${money(t.price)}</span></div>`).join('')}
      <div class="total-row"><span>Tổng tiền</span><span class="amt">${money(b.totalAmount)}</span></div>

      <div class="booking-actions">
        ${canPay ? `<button class="btn btn-success btn-block" id="btnPay">Thanh toán ngay</button>` : ''}
        ${canCancel ? `<button class="btn btn-danger ${canPay ? '' : 'btn-block'}" id="btnCancel">${b.status === 'PAID' ? 'Hủy vé' : 'Hủy giữ ghế'}</button>` : ''}
      </div>
      <a href="#/" class="btn btn-ghost btn-block" style="margin-top:10px">Về trang chủ</a>
    </div>`;

  const payBtn = document.getElementById('btnPay');
  if (payBtn) payBtn.addEventListener('click', async () => {
    payBtn.disabled = true; payBtn.textContent = 'Đang xử lý...';
    try { await api.booking.pay(id); toast('ok', 'Thanh toán thành công'); renderBooking(id); }
    catch (err) { toast('err', apiErrMsg(err)); payBtn.disabled = false; payBtn.textContent = 'Thanh toán ngay'; }
  });
  const cancelBtn = document.getElementById('btnCancel');
  if (cancelBtn) cancelBtn.addEventListener('click', async () => {
    const ok = await confirmModal('Bạn chắc chắn muốn hủy đơn này? Ghế sẽ được trả lại.', 'Hủy đơn');
    if (!ok) return;
    try { await api.booking.cancel(id); toast('ok', 'Đã hủy đơn'); renderBooking(id); }
    catch (err) { toast('err', apiErrMsg(err)); }
  });

  if (b.status === 'HOLDING' && b.remainingSeconds !== null && b.remainingSeconds !== undefined) {
    let remaining = b.remainingSeconds;
    const tick = () => {
      const el = document.getElementById('countdownTimer');
      if (!el) { clearInterval(bookingTimer); return; }
      if (remaining <= 0) { clearInterval(bookingTimer); renderBooking(id); return; }
      el.textContent = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
      remaining--;
    };
    tick();
    bookingTimer = setInterval(tick, 1000);
  }
}

/* ================= VIEW: Vé của tôi ================= */
async function viewMyTickets() {
  const cust = getCustomer();
  if (!cust) {
    $app.innerHTML = emptyState('🎫', 'Vui lòng chọn hoặc đăng ký khách hàng để xem lịch sử đặt vé.', `<button class="btn btn-primary" id="btnGoPick">Chọn khách hàng</button>`);
    document.getElementById('btnGoPick').addEventListener('click', () => openCustomerPicker());
    return;
  }
  $app.innerHTML = `<div class="page-head"><div><h1>Vé của tôi</h1><p class="subtitle">Khách hàng: ${h(cust.fullName)} · ${h(cust.email)}</p></div></div><div id="bookingListBox">${loadingState()}</div>`;
  const box = document.getElementById('bookingListBox');
  try {
    const list = await api.booking.byCustomer(cust.id);
    if (!list.length) { box.innerHTML = emptyState('🎫', 'Bạn chưa có đơn đặt vé nào.', `<a class="btn" href="#/">Đặt vé ngay</a>`); return; }
    const statusMap = { HOLDING: ['badge-gold', 'Đang giữ ghế'], PAID: ['badge-green', 'Đã thanh toán'], CANCELLED: ['badge-red', 'Đã hủy'], EXPIRED: ['badge-gray', 'Hết hạn'] };
    box.innerHTML = `<div class="booking-list">${list.map((b) => {
      const [cls, label] = statusMap[b.status] || ['badge-gray', b.status];
      return `<div class="booking-list-item" data-id="${b.id}">
        <span class="left"><b>${h(b.movieTitle)}</b><span>#${h(b.bookingCode)} · ${h(b.roomName)} · ${fmtDateTime(b.startTime)}</span></span>
        <span class="right"><span class="badge ${cls}">${label}</span><span class="amt">${money(b.totalAmount)}</span></span>
      </div>`;
    }).join('')}</div>`;
    box.querySelectorAll('.booking-list-item').forEach((row) => row.addEventListener('click', () => location.hash = '#/booking/' + row.dataset.id));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}

/* ================= VIEW: Admin — Phim ================= */
async function viewAdminMovies() {
  $app.innerHTML = `
    <div class="page-head"><div><h1>Quản lý phim</h1><p class="subtitle">Thêm, sửa, xóa và đổi trạng thái phim</p></div>
      <button class="btn btn-primary" id="btnNewMovie">+ Thêm phim</button></div>
    <div class="toolbar">
      <input class="grow" id="amKeyword" placeholder="Tìm theo tên phim / đạo diễn...">
      <select id="amStatus"><option value="">Tất cả trạng thái</option><option value="COMING_SOON">Sắp chiếu</option><option value="NOW_SHOWING">Đang chiếu</option><option value="STOPPED">Ngừng chiếu</option></select>
      <select id="amGenre"><option value="">Tất cả thể loại</option></select>
    </div>
    <div id="amTableBox">${loadingState()}</div>`;

  let genres = [];
  try { genres = await api.genres.list(); } catch {}
  const genreSel = document.getElementById('amGenre');
  genres.forEach((g) => genreSel.insertAdjacentHTML('beforeend', `<option value="${g.id}">${h(g.name)}</option>`));

  const load = () => loadAdminMovies(genres);
  document.getElementById('btnNewMovie').addEventListener('click', () => openMovieForm(null, genres, load));
  let t; document.getElementById('amKeyword').addEventListener('input', () => { clearTimeout(t); t = setTimeout(load, 350); });
  document.getElementById('amStatus').addEventListener('change', load);
  document.getElementById('amGenre').addEventListener('change', load);
  load();
}
async function loadAdminMovies(genres) {
  const box = document.getElementById('amTableBox');
  box.innerHTML = loadingState();
  const keyword = document.getElementById('amKeyword').value;
  const status = document.getElementById('amStatus').value;
  const genreId = document.getElementById('amGenre').value;
  try {
    const movies = await api.movies.list({ keyword, status: status || undefined, genreId: genreId || undefined });
    if (!movies.length) { box.innerHTML = emptyState('🎬', 'Chưa có phim nào.'); return; }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th></th><th>Tên phim</th><th>Đạo diễn</th><th>Thời lượng</th><th>Độ tuổi</th><th>Thể loại</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${movies.map((m) => `
        <tr>
          <td>${m.posterUrl ? `<img class="thumb-sm" src="${h(m.posterUrl)}">` : `<div class="thumb-sm"></div>`}</td>
          <td class="wrap"><b>${h(m.title)}</b></td>
          <td>${h(m.director || '—')}</td>
          <td>${m.durationMin ? m.durationMin + ' phút' : '—'}</td>
          <td>${h(m.ageRating || '—')}</td>
          <td class="wrap">${(m.genres || []).map((g) => g.name).join(', ')}</td>
          <td><select class="statusSel" data-id="${m.id}">
              ${['COMING_SOON', 'NOW_SHOWING', 'STOPPED'].map((s) => `<option value="${s}" ${s === m.status ? 'selected' : ''}>${{ COMING_SOON: 'Sắp chiếu', NOW_SHOWING: 'Đang chiếu', STOPPED: 'Ngừng chiếu' }[s]}</option>`).join('')}
          </select></td>
          <td><div class="row-actions">
            <button class="btn btn-sm" data-edit="${m.id}">Sửa</button>
            <button class="btn btn-sm btn-danger" data-del="${m.id}">Xóa</button>
          </div></td>
        </tr>`).join('')}</tbody></table></div>`;

    box.querySelectorAll('.statusSel').forEach((sel) => sel.addEventListener('change', async () => {
      try { await api.movies.changeStatus(sel.dataset.id, sel.value); toast('ok', 'Đã đổi trạng thái'); }
      catch (err) { handleAuthError(err); loadAdminMovies(genres); }
    }));
    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', async () => {
      const m = movies.find((x) => String(x.id) === b.dataset.edit);
      openMovieForm(m, genres, () => loadAdminMovies(genres));
    }));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmModal('Xóa phim này? Chỉ xóa được khi phim chưa có suất chiếu.', 'Xóa phim');
      if (!ok) return;
      try { await api.movies.remove(b.dataset.del); toast('ok', 'Đã xóa phim'); loadAdminMovies(genres); }
      catch (err) { handleAuthError(err); }
    }));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}
function openMovieForm(movie, genres, onSaved) {
  const genreIds = new Set((movie?.genres || []).map((g) => g.id));
  openModal(`
    <div class="modal-head"><h3>${movie ? 'Sửa phim' : 'Thêm phim mới'}</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      <form id="movieForm">
        <div class="field"><label>Tên phim *</label><input name="title" required maxlength="200" value="${h(movie?.title)}"></div>
        <div class="field"><label>Mô tả</label><textarea name="description">${h(movie?.description)}</textarea></div>
        <div class="form-row">
          <div class="field"><label>Đạo diễn</label><input name="director" maxlength="100" value="${h(movie?.director)}"></div>
          <div class="field"><label>Thời lượng (phút) *</label><input name="durationMin" type="number" min="1" max="400" required value="${movie?.durationMin || ''}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Phân loại độ tuổi</label>
            <select name="ageRating"><option value="">—</option>${['P', 'K', 'T13', 'T16', 'T18'].map((a) => `<option ${movie?.ageRating === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
          <div class="field"><label>Ngày khởi chiếu</label><input name="releaseDate" type="date" value="${movie?.releaseDate || ''}"></div>
        </div>
        <div class="field"><label>Poster URL</label><input name="posterUrl" maxlength="500" value="${h(movie?.posterUrl)}"></div>
        <div class="field"><label>Trạng thái</label>
          <select name="status">${['COMING_SOON', 'NOW_SHOWING', 'STOPPED'].map((s) => `<option value="${s}" ${(movie?.status || 'COMING_SOON') === s ? 'selected' : ''}>${{ COMING_SOON: 'Sắp chiếu', NOW_SHOWING: 'Đang chiếu', STOPPED: 'Ngừng chiếu' }[s]}</option>`).join('')}</select></div>
        <div class="field"><label>Thể loại</label>
          <div class="checkbox-grid">${genres.map((g) => `<label class="checkbox-chip"><input type="checkbox" value="${g.id}" ${genreIds.has(g.id) ? 'checked' : ''}> ${h(g.name)}</label>`).join('')}</div></div>
        <div class="modal-foot" style="padding:0;margin-top:18px">
          <button type="button" class="btn" data-close>Hủy</button>
          <button type="submit" class="btn btn-primary">${movie ? 'Lưu thay đổi' : 'Thêm phim'}</button>
        </div>
      </form>
    </div>`);
  $modalRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  document.getElementById('movieForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const genreIdsSel = [...e.target.querySelectorAll('input[type=checkbox]:checked')].map((c) => Number(c.value));
    const payload = {
      title: fd.get('title'), description: fd.get('description') || null, director: fd.get('director') || null,
      durationMin: Number(fd.get('durationMin')), ageRating: fd.get('ageRating') || null,
      releaseDate: fd.get('releaseDate') || null, posterUrl: fd.get('posterUrl') || null,
      status: fd.get('status'), genreIds: genreIdsSel,
    };
    try {
      if (movie) await api.movies.update(movie.id, payload); else await api.movies.create(payload);
      toast('ok', movie ? 'Đã cập nhật phim' : 'Đã thêm phim mới');
      closeModal(); onSaved();
    } catch (err) { handleAuthError(err); }
  });
}

/* ================= VIEW: Admin — Suất chiếu ================= */
async function viewAdminShowtimes() {
  $app.innerHTML = `
    <div class="page-head"><div><h1>Quản lý suất chiếu</h1><p class="subtitle">Thêm, sửa, hủy và xóa suất chiếu</p></div>
      <button class="btn btn-primary" id="btnNewShowtime">+ Thêm suất chiếu</button></div>
    <div class="toolbar">
      <select id="asMovie"><option value="">Tất cả phim</option></select>
      <select id="asRoom"><option value="">Tất cả phòng</option></select>
      <input id="asDate" type="date">
      <select id="asStatus"><option value="">Tất cả trạng thái</option><option value="OPEN">Đang mở bán</option><option value="CANCELLED">Đã hủy</option><option value="FINISHED">Đã chiếu xong</option></select>
      <button class="btn btn-sm" id="asClear">Xóa lọc</button>
    </div>
    <div id="asTableBox">${loadingState()}</div>`;

  let movies = [], rooms = [];
  try { [movies, rooms] = await Promise.all([api.movies.list({}), api.rooms.list()]); } catch {}
  const movieSel = document.getElementById('asMovie');
  movies.forEach((m) => movieSel.insertAdjacentHTML('beforeend', `<option value="${m.id}">${h(m.title)}</option>`));
  const roomSel = document.getElementById('asRoom');
  rooms.forEach((r) => roomSel.insertAdjacentHTML('beforeend', `<option value="${r.id}">${h(r.name)}</option>`));

  const load = () => loadAdminShowtimes(movies, rooms);
  document.getElementById('btnNewShowtime').addEventListener('click', () => openShowtimeForm(null, movies, rooms, load));
  ['asMovie', 'asRoom', 'asDate', 'asStatus'].forEach((id) => document.getElementById(id).addEventListener('change', load));
  document.getElementById('asClear').addEventListener('click', () => {
    ['asMovie', 'asRoom', 'asDate', 'asStatus'].forEach((id) => document.getElementById(id).value = '');
    load();
  });
  load();
}
async function loadAdminShowtimes(movies, rooms) {
  const box = document.getElementById('asTableBox');
  box.innerHTML = loadingState();
  const params = {
    movieId: document.getElementById('asMovie').value || undefined,
    roomId: document.getElementById('asRoom').value || undefined,
    date: document.getElementById('asDate').value || undefined,
    status: document.getElementById('asStatus').value || undefined,
  };
  try {
    const list = await api.showtimes.list(params);
    if (!list.length) { box.innerHTML = emptyState('🗓️', 'Không có suất chiếu nào phù hợp.'); return; }
    const statusMap = { OPEN: ['badge-green', 'Đang mở bán'], CANCELLED: ['badge-red', 'Đã hủy'], FINISHED: ['badge-gray', 'Đã chiếu xong'] };
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Phim</th><th>Phòng</th><th>Bắt đầu</th><th>Kết thúc</th><th>Giá vé gốc</th><th>Ghế</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${list.map((s) => {
        const [cls, label] = statusMap[s.status] || ['badge-gray', s.status];
        return `<tr>
          <td class="wrap"><b>${h(s.movieTitle)}</b></td>
          <td>${h(s.roomName)}<br><span style="color:var(--text-muted);font-size:.76rem">${h(s.screenType)}</span></td>
          <td>${fmtDateTime(s.startTime)}</td>
          <td>${fmtDateTime(s.endTime)}</td>
          <td>${money(s.basePrice)}</td>
          <td>${s.soldSeats ?? 0}/${s.totalSeats ?? '—'}</td>
          <td><span class="badge ${cls}">${label}</span></td>
          <td><div class="row-actions">
            <button class="btn btn-sm" data-edit="${s.id}">Sửa</button>
            ${s.status === 'OPEN' ? `<button class="btn btn-sm" data-cancel="${s.id}">Hủy</button>` : ''}
            <button class="btn btn-sm btn-danger" data-del="${s.id}">Xóa</button>
          </div></td>
        </tr>`;
      }).join('')}</tbody></table></div>`;

    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const s = list.find((x) => String(x.id) === b.dataset.edit);
      openShowtimeForm(s, movies, rooms, () => loadAdminShowtimes(movies, rooms));
    }));
    box.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmModal('Hủy suất chiếu này?', 'Hủy suất');
      if (!ok) return;
      try { await api.showtimes.cancel(b.dataset.cancel); toast('ok', 'Đã hủy suất chiếu'); loadAdminShowtimes(movies, rooms); }
      catch (err) { handleAuthError(err); }
    }));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmModal('Xóa suất chiếu này? Chỉ xóa được khi chưa có đơn đặt vé.', 'Xóa suất');
      if (!ok) return;
      try { await api.showtimes.remove(b.dataset.del); toast('ok', 'Đã xóa suất chiếu'); loadAdminShowtimes(movies, rooms); }
      catch (err) { handleAuthError(err); }
    }));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}
function toLocalInputValue(iso) {
  if (!iso) return '';
  return iso.slice(0, 16);
}
function openShowtimeForm(s, movies, rooms, onSaved) {
  openModal(`
    <div class="modal-head"><h3>${s ? 'Sửa suất chiếu' : 'Thêm suất chiếu'}</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      <form id="showtimeForm">
        <div class="field"><label>Phim *</label><select name="movieId" required>${movies.map((m) => `<option value="${m.id}" ${s?.movieId === m.id ? 'selected' : ''}>${h(m.title)}</option>`).join('')}</select></div>
        <div class="field"><label>Phòng chiếu *</label><select name="roomId" required>${rooms.map((r) => `<option value="${r.id}" ${s?.roomId === r.id ? 'selected' : ''}>${h(r.name)} (${h(r.screenType)})</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="field"><label>Giờ bắt đầu *</label><input name="startTime" type="datetime-local" required value="${toLocalInputValue(s?.startTime)}"></div>
          <div class="field"><label>Giá vé gốc *</label><input name="basePrice" type="number" min="0" step="1000" required value="${s?.basePrice ?? ''}"></div>
        </div>
        <div class="field"><label>Trạng thái</label>
          <select name="status">${['OPEN', 'CANCELLED', 'FINISHED'].map((st) => `<option value="${st}" ${(s?.status || 'OPEN') === st ? 'selected' : ''}>${{ OPEN: 'Đang mở bán', CANCELLED: 'Đã hủy', FINISHED: 'Đã chiếu xong' }[st]}</option>`).join('')}</select></div>
        <p class="hint">Giờ kết thúc được hệ thống tự tính = giờ bắt đầu + thời lượng phim + 15 phút dọn phòng.</p>
        <div class="modal-foot" style="padding:0;margin-top:18px">
          <button type="button" class="btn" data-close>Hủy</button>
          <button type="submit" class="btn btn-primary">${s ? 'Lưu thay đổi' : 'Thêm suất chiếu'}</button>
        </div>
      </form>
    </div>`);
  $modalRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  document.getElementById('showtimeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      movieId: Number(fd.get('movieId')), roomId: Number(fd.get('roomId')),
      startTime: fd.get('startTime') + ':00', basePrice: Number(fd.get('basePrice')), status: fd.get('status'),
    };
    try {
      if (s) await api.showtimes.update(s.id, payload); else await api.showtimes.create(payload);
      toast('ok', s ? 'Đã cập nhật suất chiếu' : 'Đã thêm suất chiếu');
      closeModal(); onSaved();
    } catch (err) { handleAuthError(err); }
  });
}

/* ================= VIEW: Admin — Phòng chiếu (chỉ xem) ================= */
async function viewAdminRooms() {
  $app.innerHTML = `<div class="page-head"><div><h1>Phòng chiếu</h1><p class="subtitle">Danh sách phòng chiếu trong hệ thống (chỉ xem)</p></div></div><div id="roomBox">${loadingState()}</div>`;
  const box = document.getElementById('roomBox');
  try {
    const rooms = await api.rooms.list();
    if (!rooms.length) { box.innerHTML = emptyState('🏟️', 'Chưa có phòng chiếu nào.'); return; }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Tên phòng</th><th>Loại màn hình</th><th>Số hàng</th><th>Ghế/hàng</th><th>Tổng ghế</th><th>Trạng thái</th></tr></thead>
      <tbody>${rooms.map((r) => `<tr>
        <td><b>${h(r.name)}</b></td><td>${h(r.screenType)}</td><td>${r.totalRows}</td><td>${r.seatsPerRow}</td><td>${r.totalSeats ?? '—'}</td>
        <td><span class="badge ${r.active ? 'badge-green' : 'badge-gray'}">${r.active ? 'Hoạt động' : 'Ngừng'}</span></td>
      </tr>`).join('')}</tbody></table></div>`;
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}
