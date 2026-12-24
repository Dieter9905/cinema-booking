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

/* ---------------- Phiên đăng nhập hợp nhất (ADMIN / STAFF / CUSTOMER, cookie phía server) ----------------
 * currentUser = { username, fullName, role } | null — luôn lấy từ GET /api/auth/me, không dùng localStorage.
 * counterCustomer = khách hàng đang được nhân viên quầy vé chọn để bán vé hộ (chỉ có ý nghĩa với STAFF/ADMIN,
 * sống trong bộ nhớ của tab hiện tại, mất khi tải lại trang — cố ý, đây chỉ là trạng thái tạm của một lượt bán).
 */
let currentUser = null;
let counterCustomer = null;

function hasRole(...roles) { return !!currentUser && roles.includes(currentUser.role); }

/** Những route cần vai trò gì — dùng chung cho cả nav hiển thị lẫn router guard. null = không giới hạn. */
function routeRoles(path) {
  if (path.startsWith('/admin')) return ['ADMIN'];
  if (path === '/my-tickets') return ['CUSTOMER'];
  if (path === '/counter' || path === '/checkin') return ['STAFF', 'ADMIN'];
  return null;
}

function applyNavVisibility() {
  document.querySelectorAll('#mainNav [data-role]').forEach((el) => {
    const roles = el.dataset.role.split(',');
    el.hidden = !(currentUser && roles.includes(currentUser.role));
  });
}

function renderAccountSlot() {
  const slot = document.getElementById('accountSlot');
  if (!currentUser) {
    slot.innerHTML = `<button class="btn-login" id="btnLogin">Đăng nhập</button>`;
    document.getElementById('btnLogin').addEventListener('click', () => openLoginModal());
    return;
  }
  const roleBadge = { ADMIN: ['badge-gold', 'Quản trị'], STAFF: ['badge-blue', 'Nhân viên'], CUSTOMER: ['badge-green', 'Khách hàng'] };
  const [cls, label] = roleBadge[currentUser.role] || ['badge-gray', currentUser.role];
  slot.innerHTML = `
    <div class="chip-account" id="chipAccount">
      <span class="chip-avatar">${h(currentUser.fullName.charAt(0).toUpperCase())}</span>
      <span>${h(currentUser.fullName)}</span>
      <span class="badge ${cls}">${label}</span>
    </div>`;
  document.getElementById('chipAccount').addEventListener('click', async () => {
    const ok = await confirmModal('Đăng xuất khỏi tài khoản "' + currentUser.fullName + '"?', 'Đăng xuất');
    if (!ok) return;
    try { await api.auth.logout(); } catch {}
    currentUser = null;
    counterCustomer = null;
    renderAccountSlot();
    applyNavVisibility();
    toast('ok', 'Đã đăng xuất');
    location.hash = '#/';
    router();
  });
}

/** Dùng cho mọi thao tác API cần đăng nhập: khi 401/403, coi là hết phiên — dọn state, báo lỗi, điều hướng về nơi an toàn. */
function handleAuthError(err) {
  toast('err', apiErrMsg(err));
  if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
    currentUser = null;
    counterCustomer = null;
    renderAccountSlot();
    applyNavVisibility();
    if (routeRoles(currentPath())) location.hash = '#/';
  }
}

async function checkSession() {
  try { currentUser = await api.auth.me(); } catch { currentUser = null; }
  renderAccountSlot();
  applyNavVisibility();
}

/** Modal đăng nhập / đăng ký hợp nhất cho cả 3 vai trò. opts.mode: 'login' | 'register'. opts.onSuccess: gọi lại sau khi đăng nhập/đăng ký thành công. */
function openLoginModal(opts = {}) {
  const mode = opts.mode || 'login';
  openModal(`
    <div class="modal-head"><h3>Tài khoản</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      <div class="tabs" id="authTabs" style="margin-bottom:18px">
        <button type="button" class="tab ${mode === 'login' ? 'active' : ''}" data-tab="login">Đăng nhập</button>
        <button type="button" class="tab ${mode === 'register' ? 'active' : ''}" data-tab="register">Đăng ký</button>
      </div>
      <div id="authTabBody"></div>
    </div>`, {});
  $modalRoot.querySelector('[data-close]').addEventListener('click', closeModal);
  document.querySelectorAll('#authTabs .tab').forEach((t) => t.addEventListener('click', () => {
    document.querySelectorAll('#authTabs .tab').forEach((x) => x.classList.toggle('active', x === t));
    renderAuthTabBody(t.dataset.tab, opts.onSuccess);
  }));
  renderAuthTabBody(mode, opts.onSuccess);
}
function renderAuthTabBody(tab, onSuccess) {
  const box = document.getElementById('authTabBody');
  if (tab === 'login') {
    box.innerHTML = `
      <p class="modal-text">Nhân viên / quản trị đăng nhập bằng tên đăng nhập. Khách hàng đăng nhập bằng email.</p>
      <form id="loginForm">
        <div class="field"><label>Tên đăng nhập hoặc email *</label><input name="username" required autofocus></div>
        <div class="field"><label>Mật khẩu *</label><input name="password" type="password" required></div>
        <div id="loginErr" class="err" style="margin-bottom:10px"></div>
        <button class="btn btn-primary btn-block" type="submit">Đăng nhập</button>
      </form>`;
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errBox = document.getElementById('loginErr');
      errBox.textContent = '';
      try {
        currentUser = await api.auth.login(fd.get('username'), fd.get('password'));
        renderAccountSlot(); applyNavVisibility();
        closeModal();
        toast('ok', 'Xin chào ' + currentUser.fullName);
        if (onSuccess) onSuccess();
      } catch (err) { errBox.textContent = apiErrMsg(err); }
    });
  } else {
    box.innerHTML = `
      <p class="modal-text">Đăng ký tài khoản khách hàng để đặt vé và xem lịch sử đặt vé.</p>
      <form id="registerForm">
        <div class="field"><label>Họ tên *</label><input name="fullName" required maxlength="100"></div>
        <div class="field"><label>Email *</label><input name="email" type="email" required></div>
        <div class="field"><label>Số điện thoại * (10 số, bắt đầu 0)</label><input name="phone" required pattern="0\\d{9}"></div>
        <div class="field"><label>Mật khẩu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minlength="6"></div>
        <div id="registerErr" class="err" style="margin-bottom:10px"></div>
        <button class="btn btn-primary btn-block" type="submit">Đăng ký &amp; đăng nhập</button>
      </form>`;
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errBox = document.getElementById('registerErr');
      errBox.textContent = '';
      const email = fd.get('email'), password = fd.get('password');
      try {
        await api.customers.create({ fullName: fd.get('fullName'), email, phone: fd.get('phone'), password });
        currentUser = await api.auth.login(email, password);
        renderAccountSlot(); applyNavVisibility();
        closeModal();
        toast('ok', 'Đăng ký thành công, xin chào ' + currentUser.fullName);
        if (onSuccess) onSuccess();
      } catch (err) { errBox.textContent = apiErrMsg(err); }
    });
  }
}

/** Modal chọn / tạo khách hàng — dùng cho quầy vé (chọn khách để bán hộ) và cho nhân viên vào thẳng trang chọn ghế.
 * Trả về Promise<customer|null> (null nếu người dùng đóng modal mà chưa chọn). */
function openCustomerPickerModal() {
  return new Promise((resolve) => {
    openModal(`
      <div class="modal-head"><h3>Chọn khách hàng</h3><button class="modal-close" data-close>×</button></div>
      <div class="modal-body">
        <input id="custSearch" placeholder="Tìm theo tên, email, số điện thoại...">
        <div id="custPickerList" class="customer-picker-list" style="margin-top:12px">${loadingState()}</div>
        <div class="divider-text">hoặc tạo khách hàng mới</div>
        <form id="custCreateForm">
          <div class="field"><label>Họ tên *</label><input name="fullName" required maxlength="100"></div>
          <div class="field"><label>Email *</label><input name="email" type="email" required></div>
          <div class="field"><label>Số điện thoại * (10 số, bắt đầu 0)</label><input name="phone" required pattern="0\\d{9}"></div>
          <div class="field"><label>Mật khẩu ban đầu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minlength="6"></div>
          <button class="btn btn-primary btn-block" type="submit">Tạo khách hàng &amp; chọn</button>
        </form>
      </div>`, {});
    $modalRoot.querySelector('[data-close]').addEventListener('click', () => { closeModal(); resolve(null); });

    let allCustomers = [];
    const renderList = (keyword) => {
      const box = document.getElementById('custPickerList');
      if (!box) return;
      const kw = (keyword || '').trim().toLowerCase();
      const filtered = kw ? allCustomers.filter((c) => (c.fullName + c.email + c.phone).toLowerCase().includes(kw)) : allCustomers;
      if (!filtered.length) { box.innerHTML = `<p class="modal-text">Không tìm thấy khách hàng nào.</p>`; return; }
      box.innerHTML = filtered.map((c) => `
        <div class="customer-picker-item" data-id="${c.id}">
          <span>${h(c.fullName)}<br><span style="color:var(--text-muted);font-size:.76rem">${h(c.email)} · ${h(c.phone)}</span></span>
          <span class="btn btn-sm">Chọn</span>
        </div>`).join('');
      box.querySelectorAll('.customer-picker-item').forEach((row) => row.addEventListener('click', () => {
        const c = allCustomers.find((x) => String(x.id) === row.dataset.id);
        closeModal();
        resolve(c);
      }));
    };
    (async () => {
      try { allCustomers = await api.customers.list(); renderList(''); }
      catch (err) {
        const box = document.getElementById('custPickerList');
        if (box) box.innerHTML = `<p class="err">${h(apiErrMsg(err))}</p>`;
        handleAuthError(err);
      }
    })();
    document.getElementById('custSearch').addEventListener('input', (e) => renderList(e.target.value));
    document.getElementById('custCreateForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const created = await api.customers.create({ fullName: fd.get('fullName'), email: fd.get('email'), phone: fd.get('phone'), password: fd.get('password') });
        closeModal();
        toast('ok', 'Đã tạo khách hàng ' + created.fullName);
        resolve(created);
      } catch (err) { toast('err', apiErrMsg(err)); }
    });
  });
}

/** Banner nhỏ hiển thị trên trang chọn ghế khi nhân viên/quản trị đang bán vé hộ một khách hàng cụ thể. */
function counterBannerHtml() {
  if (!(counterCustomer && hasRole('STAFF', 'ADMIN'))) return '';
  return `<div class="counter-banner"><span>🎟️ Đang bán vé cho khách: <b>${h(counterCustomer.fullName)}</b> (${h(counterCustomer.email)})</span><button type="button" class="btn btn-sm btn-ghost" id="btnCancelCounterSale">Đổi khách hàng</button></div>`;
}
function wireCounterBanner() {
  const b = document.getElementById('btnCancelCounterSale');
  if (b) b.addEventListener('click', () => { counterCustomer = null; router(); });
}

/* ---------------- Router ---------------- */
const routes = [
  { re: /^\/$/, view: viewHome },
  { re: /^\/movie\/(\d+)$/, view: viewMovieDetail },
  { re: /^\/seats\/(\d+)$/, view: viewSeats },
  { re: /^\/booking\/(\d+)$/, view: viewBookingDetail },
  { re: /^\/my-tickets$/, view: viewMyTickets },
  { re: /^\/counter$/, view: viewCounter },
  { re: /^\/checkin$/, view: viewCheckin },
  { re: /^\/admin\/movies$/, view: viewAdminMovies },
  { re: /^\/admin\/showtimes$/, view: viewAdminShowtimes },
  { re: /^\/admin\/rooms$/, view: viewAdminRooms },
  { re: /^\/admin\/staff$/, view: viewAdminStaff },
];

function currentPath() {
  return location.hash.slice(1) || '/';
}
function router() {
  const path = currentPath();
  const needed = routeRoles(path);
  if (needed) {
    if (!currentUser) {
      toast('warn', 'Vui lòng đăng nhập để truy cập trang này');
      location.hash = '#/';
      openLoginModal();
      return;
    }
    if (!needed.includes(currentUser.role)) {
      toast('warn', 'Bạn không có quyền truy cập trang này');
      location.hash = '#/';
      return;
    }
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
  renderAccountSlot();
  document.getElementById('hamburgerBtn').addEventListener('click', () => document.getElementById('mainNav').classList.toggle('open'));
  document.querySelectorAll('.nav-dropdown-btn').forEach((btn) => btn.addEventListener('click', () => btn.parentElement.classList.toggle('open')));
  await checkSession();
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

  async function doHold(customerId) {
    const btn = document.getElementById('btnHold');
    btn.disabled = true; btn.textContent = 'Đang xử lý...';
    const payload = { seats: [...selected.keys()] };
    if (customerId) payload.customerId = customerId;
    try {
      const booking = await api.booking.hold(showtimeId, payload);
      toast('ok', 'Giữ ghế thành công, vui lòng thanh toán trong 5 phút');
      location.hash = '#/booking/' + booking.id;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) { handleAuthError(err); return; }
      toast('err', apiErrMsg(err));
      if (err.data && err.data.conflictSeats) err.data.conflictSeats.forEach((c) => selected.delete(c));
      try { map = await api.booking.seatMap(showtimeId); } catch {}
      renderGrid(); renderSummary();
      if (document.getElementById('btnHold')) { document.getElementById('btnHold').disabled = false; }
    }
  }

  async function onHoldClick() {
    if (!currentUser) {
      toast('warn', 'Vui lòng đăng nhập để đặt vé');
      openLoginModal({ onSuccess: onHoldClick });
      return;
    }
    if (currentUser.role === 'CUSTOMER') { doHold(null); return; }
    // STAFF/ADMIN: cần biết đang bán vé hộ khách hàng nào.
    if (counterCustomer) { doHold(counterCustomer.id); return; }
    const c = await openCustomerPickerModal();
    if (!c) return;
    counterCustomer = c;
    const bannerSlot = document.getElementById('seatCounterBanner');
    if (bannerSlot) { bannerSlot.innerHTML = counterBannerHtml(); wireCounterBanner(); }
    doHold(c.id);
  }

  const priceChips = Object.entries(map.priceBySeatType || {}).map(([type, price]) => `<span class="genre-tag">${h(type)}: ${money(price)}</span>`).join('');

  $app.innerHTML = `
    <button type="button" class="btn btn-ghost btn-sm" style="margin-bottom:16px" id="btnBackFromSeats">← Quay lại</button>
    <div id="seatCounterBanner">${counterBannerHtml()}</div>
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
  wireCounterBanner();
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
      ${b.tickets.map((t) => `<div class="ticket-row"><span>Ghế ${h(t.seatCode)} (${h(t.seatType)})${t.checkedInAt ? ' · <span style="color:var(--success)">✓ đã vào rạp</span>' : ''}</span><span>${money(t.price)}</span></div>`).join('')}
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
    catch (err) { handleAuthError(err); payBtn.disabled = false; payBtn.textContent = 'Thanh toán ngay'; }
  });
  const cancelBtn = document.getElementById('btnCancel');
  if (cancelBtn) cancelBtn.addEventListener('click', async () => {
    const ok = await confirmModal('Bạn chắc chắn muốn hủy đơn này? Ghế sẽ được trả lại.', 'Hủy đơn');
    if (!ok) return;
    try { await api.booking.cancel(id); toast('ok', 'Đã hủy đơn'); renderBooking(id); }
    catch (err) { handleAuthError(err); }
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

/* ================= VIEW: Vé của tôi (chỉ CUSTOMER — router đã chặn vai trò khác) ================= */
async function viewMyTickets() {
  $app.innerHTML = `<div class="page-head"><div><h1>Vé của tôi</h1><p class="subtitle">Khách hàng: ${h(currentUser.fullName)}</p></div></div><div id="bookingListBox">${loadingState()}</div>`;
  const box = document.getElementById('bookingListBox');
  try {
    const list = await api.booking.byCustomer();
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
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); handleAuthError(err); }
}

/* ================= VIEW: Quầy vé (STAFF/ADMIN) ================= */
async function viewCounter() {
  if (counterCustomer) { renderCounterStep2(); return; }
  renderCounterStep1();
}
function renderCounterStep1() {
  $app.innerHTML = `
    <div class="page-head"><div><h1>Quầy vé</h1><p class="subtitle">Bước 1 / 2 — chọn khách hàng cho đơn bán tại quầy</p></div></div>
    <div class="section-card">
      <button class="btn btn-primary" id="btnPickCust">Chọn / tạo khách hàng</button>
    </div>`;
  document.getElementById('btnPickCust').addEventListener('click', async () => {
    const c = await openCustomerPickerModal();
    if (!c) return;
    counterCustomer = c;
    toast('ok', 'Đã chọn khách hàng ' + c.fullName);
    renderCounterStep2();
  });
}
async function renderCounterStep2() {
  $app.innerHTML = `
    <div class="page-head">
      <div><h1>Quầy vé</h1><p class="subtitle">Bước 2 / 2 — chọn suất chiếu cho khách <b>${h(counterCustomer.fullName)}</b> (${h(counterCustomer.email)})</p></div>
      <button type="button" class="btn btn-ghost btn-sm" id="btnChangeCust">← Đổi khách hàng</button>
    </div>
    <div class="toolbar">
      <select id="ctMovie"><option value="">Tất cả phim</option></select>
      <input id="ctDate" type="date">
      <button type="button" class="btn btn-sm" id="ctClear">Xóa lọc</button>
    </div>
    <div id="ctTableBox">${loadingState()}</div>`;
  document.getElementById('btnChangeCust').addEventListener('click', () => { counterCustomer = null; renderCounterStep1(); });

  let movies = [];
  try { movies = await api.movies.list({}); } catch {}
  const movieSel = document.getElementById('ctMovie');
  movies.forEach((m) => movieSel.insertAdjacentHTML('beforeend', `<option value="${m.id}">${h(m.title)}</option>`));

  const load = () => loadCounterShowtimes();
  document.getElementById('ctMovie').addEventListener('change', load);
  document.getElementById('ctDate').addEventListener('change', load);
  document.getElementById('ctClear').addEventListener('click', () => {
    document.getElementById('ctMovie').value = '';
    document.getElementById('ctDate').value = '';
    load();
  });
  load();
}
async function loadCounterShowtimes() {
  const box = document.getElementById('ctTableBox');
  if (!box) return;
  box.innerHTML = loadingState();
  const params = {
    movieId: document.getElementById('ctMovie').value || undefined,
    date: document.getElementById('ctDate').value || undefined,
    status: 'OPEN',
  };
  try {
    const list = await api.showtimes.list(params);
    if (!list.length) { box.innerHTML = emptyState('🗓️', 'Không có suất chiếu nào phù hợp.'); return; }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Phim</th><th>Phòng</th><th>Bắt đầu</th><th>Ghế trống</th><th></th></tr></thead>
      <tbody>${list.map((s) => `
        <tr data-id="${s.id}" style="cursor:pointer">
          <td class="wrap"><b>${h(s.movieTitle)}</b></td>
          <td>${h(s.roomName)}<br><span style="color:var(--text-muted);font-size:.76rem">${h(s.screenType)}</span></td>
          <td>${fmtDateTime(s.startTime)}</td>
          <td>${(s.totalSeats ?? 0) - (s.soldSeats ?? 0)}/${s.totalSeats ?? '—'}</td>
          <td><button type="button" class="btn btn-sm btn-primary" data-pick="${s.id}">Chọn ghế →</button></td>
        </tr>`).join('')}</tbody></table></div>`;
    box.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      location.hash = '#/seats/' + b.dataset.pick;
    }));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}

/* ================= VIEW: Check-in vé tại cửa (STAFF/ADMIN) ================= */
let checkinTicketsCache = [];
async function viewCheckin() {
  $app.innerHTML = `
    <div class="page-head"><div><h1>Check-in vé</h1><p class="subtitle">Chọn suất chiếu để xem danh sách vé và check-in tại cửa</p></div></div>
    <div class="toolbar">
      <select id="ciMovie"><option value="">Tất cả phim</option></select>
      <input id="ciDate" type="date">
      <select id="ciShowtime"><option value="">— Chọn suất chiếu —</option></select>
    </div>
    <div id="ciTicketBox">${emptyState('🚪', 'Chọn một suất chiếu ở trên để xem danh sách vé.')}</div>`;

  const today = new Date();
  document.getElementById('ciDate').value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  let movies = [];
  try { movies = await api.movies.list({}); } catch {}
  const movieSel = document.getElementById('ciMovie');
  movies.forEach((m) => movieSel.insertAdjacentHTML('beforeend', `<option value="${m.id}">${h(m.title)}</option>`));

  const loadShowtimeOptions = async () => {
    const sel = document.getElementById('ciShowtime');
    sel.innerHTML = '<option value="">— Chọn suất chiếu —</option>';
    try {
      const list = await api.showtimes.list({
        movieId: document.getElementById('ciMovie').value || undefined,
        date: document.getElementById('ciDate').value || undefined,
      });
      list.forEach((s) => sel.insertAdjacentHTML('beforeend', `<option value="${s.id}">${fmtTime(s.startTime)} · ${h(s.movieTitle)} · ${h(s.roomName)}</option>`));
    } catch (err) { toast('err', apiErrMsg(err)); }
    document.getElementById('ciTicketBox').innerHTML = emptyState('🚪', 'Chọn một suất chiếu ở trên để xem danh sách vé.');
  };
  document.getElementById('ciMovie').addEventListener('change', loadShowtimeOptions);
  document.getElementById('ciDate').addEventListener('change', loadShowtimeOptions);
  document.getElementById('ciShowtime').addEventListener('change', (e) => {
    if (e.target.value) loadCheckinTickets(e.target.value);
    else document.getElementById('ciTicketBox').innerHTML = emptyState('🚪', 'Chọn một suất chiếu ở trên để xem danh sách vé.');
  });
  loadShowtimeOptions();
}
function ticketRowHtml(t) {
  const checkedIn = !!t.checkedInAt;
  const bookable = t.status === 'BOOKED' && !checkedIn;
  let statusBadge;
  if (checkedIn) statusBadge = `<span class="badge badge-green">✓ Đã vào rạp</span>`;
  else if (t.status === 'BOOKED') statusBadge = `<span class="badge badge-gold">Chưa vào rạp</span>`;
  else statusBadge = `<span class="badge badge-gray">${h(t.status)}</span>`;
  return `<tr data-ticket-row="${t.id}">
    <td><b>${h(t.seatCode)}</b></td>
    <td>${h(t.customerName || '—')}</td>
    <td>#${h(t.bookingId)}</td>
    <td>${statusBadge}</td>
    <td>${checkedIn ? fmtDateTime(t.checkedInAt) : '—'}</td>
    <td>${bookable ? `<button type="button" class="btn btn-sm btn-primary" data-checkin="${t.id}">Check-in</button>` : `<button type="button" class="btn btn-sm" disabled>${checkedIn ? 'Đã check-in' : 'Chưa thanh toán'}</button>`}</td>
  </tr>`;
}
async function loadCheckinTickets(showtimeId) {
  const box = document.getElementById('ciTicketBox');
  box.innerHTML = loadingState();
  try {
    checkinTicketsCache = await api.showtimes.tickets(showtimeId);
    if (!checkinTicketsCache.length) { box.innerHTML = emptyState('🎫', 'Suất chiếu này chưa có vé nào.'); return; }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Ghế</th><th>Khách hàng</th><th>Mã đơn</th><th>Trạng thái</th><th>Giờ check-in</th><th>Thao tác</th></tr></thead>
      <tbody>${checkinTicketsCache.map(ticketRowHtml).join('')}</tbody></table></div>`;
    wireCheckinButtons();
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); handleAuthError(err); }
}
function wireCheckinButtons() {
  document.querySelectorAll('#ciTicketBox [data-checkin]').forEach((b) => b.addEventListener('click', async () => {
    const ticketId = b.dataset.checkin;
    b.disabled = true; b.textContent = 'Đang xử lý...';
    try {
      await api.tickets.checkin(ticketId);
      const t = checkinTicketsCache.find((x) => String(x.id) === ticketId);
      if (t) t.checkedInAt = new Date().toISOString();
      const tr = document.querySelector(`tr[data-ticket-row="${ticketId}"]`);
      if (tr && t) tr.outerHTML = ticketRowHtml(t);
      toast('ok', 'Đã check-in ghế ' + (t ? t.seatCode : ''));
    } catch (err) {
      b.disabled = false; b.textContent = 'Check-in';
      handleAuthError(err);
    }
  }));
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

/* ================= VIEW: Admin — Nhân viên (chỉ ADMIN) ================= */
async function viewAdminStaff() {
  $app.innerHTML = `
    <div class="page-head"><div><h1>Nhân viên</h1><p class="subtitle">Quản lý tài khoản quản trị &amp; nhân viên quầy vé</p></div>
      <button class="btn btn-primary" id="btnNewStaff">+ Thêm nhân viên</button></div>
    <div id="staffTableBox">${loadingState()}</div>`;
  document.getElementById('btnNewStaff').addEventListener('click', () => openStaffForm(loadAdminStaff));
  loadAdminStaff();
}
async function loadAdminStaff() {
  const box = document.getElementById('staffTableBox');
  box.innerHTML = loadingState();
  try {
    const list = await api.staff.list();
    if (!list.length) { box.innerHTML = emptyState('🧑‍💼', 'Chưa có nhân viên nào.'); return; }
    const roleBadge = { ADMIN: ['badge-gold', 'Quản trị'], STAFF: ['badge-blue', 'Nhân viên'] };
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
      <tbody>${list.map((s) => {
        const [cls, label] = roleBadge[s.role] || ['badge-gray', s.role];
        return `<tr>
          <td><b>${h(s.username)}</b></td>
          <td>${h(s.fullName)}</td>
          <td><span class="badge ${cls}">${label}</span></td>
          <td>${s.createdAt ? fmtDateTime(s.createdAt) : '—'}</td>
          <td><button class="btn btn-sm btn-danger" data-del="${s.id}">Xóa</button></td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmModal('Xóa tài khoản nhân viên này?', 'Xóa');
      if (!ok) return;
      try { await api.staff.remove(b.dataset.del); toast('ok', 'Đã xóa nhân viên'); loadAdminStaff(); }
      catch (err) { handleAuthError(err); }
    }));
  } catch (err) { box.innerHTML = emptyState('⚠️', h(apiErrMsg(err))); }
}
function openStaffForm(onSaved) {
  openModal(`
    <div class="modal-head"><h3>Thêm nhân viên</h3><button class="modal-close" data-close>×</button></div>
    <div class="modal-body">
      <form id="staffForm">
        <div class="field"><label>Tên đăng nhập *</label><input name="username" required maxlength="50"></div>
        <div class="field"><label>Mật khẩu * (tối thiểu 6 ký tự)</label><input name="password" type="password" required minlength="6"></div>
        <div class="field"><label>Họ tên *</label><input name="fullName" required maxlength="100"></div>
        <div class="field"><label>Vai trò *</label><select name="role"><option value="STAFF">Nhân viên</option><option value="ADMIN">Quản trị</option></select></div>
        <div id="staffFormErr" class="err" style="margin-bottom:10px"></div>
        <div class="modal-foot" style="padding:0;margin-top:18px">
          <button type="button" class="btn" data-close>Hủy</button>
          <button type="submit" class="btn btn-primary">Thêm nhân viên</button>
        </div>
      </form>
    </div>`);
  $modalRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  document.getElementById('staffForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const errBox = document.getElementById('staffFormErr');
    errBox.textContent = '';
    try {
      await api.staff.create({ username: fd.get('username'), password: fd.get('password'), fullName: fd.get('fullName'), role: fd.get('role') });
      toast('ok', 'Đã thêm nhân viên');
      closeModal(); onSaved();
    } catch (err) { errBox.textContent = apiErrMsg(err); handleAuthError(err); }
  });
}
