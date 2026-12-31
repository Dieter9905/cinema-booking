import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth, hasRole } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { ROLE_BADGE } from '../lib/format';
import Icon from './Icon';

export default function Shell({ children }) {
  const { user, logout, requireLogin } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  async function doLogout() {
    const ok = await confirm(`Đăng xuất khỏi tài khoản "${user.fullName}"?`, 'Đăng xuất');
    if (!ok) return;
    await logout();
    toast('ok', 'Đã đăng xuất');
    navigate('/');
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand" onClick={() => setNavOpen(false)}>FOYER<span>.</span></NavLink>
          <nav className={`main-nav ${navOpen ? 'open' : ''}`} id="mainNav">
            <NavLink to="/" end onClick={() => setNavOpen(false)}>Trang chủ</NavLink>
            {hasRole(user, 'CUSTOMER') && <NavLink to="/my-tickets" onClick={() => setNavOpen(false)}>Vé của tôi</NavLink>}
            {hasRole(user, 'STAFF', 'ADMIN') && <NavLink to="/counter" onClick={() => setNavOpen(false)}>Quầy vé</NavLink>}
            {hasRole(user, 'STAFF', 'ADMIN') && <NavLink to="/checkin" onClick={() => setNavOpen(false)}>Check-in vé</NavLink>}
            {hasRole(user, 'ADMIN') && (
              <div className={`nav-dropdown ${adminOpen ? 'open' : ''}`}>
                <button type="button" className="nav-dropdown-btn" onClick={() => setAdminOpen((o) => !o)}>Quản trị ▾</button>
                <div className="nav-dropdown-menu">
                  <NavLink to="/admin/movies" onClick={() => { setAdminOpen(false); setNavOpen(false); }}>Quản lý phim</NavLink>
                  <NavLink to="/admin/showtimes" onClick={() => { setAdminOpen(false); setNavOpen(false); }}>Quản lý suất chiếu</NavLink>
                  <NavLink to="/admin/rooms" onClick={() => { setAdminOpen(false); setNavOpen(false); }}>Phòng chiếu</NavLink>
                  <NavLink to="/admin/staff" onClick={() => { setAdminOpen(false); setNavOpen(false); }}>Nhân viên</NavLink>
                  <NavLink to="/admin/customers" onClick={() => { setAdminOpen(false); setNavOpen(false); }}>Khách hàng</NavLink>
                </div>
              </div>
            )}
          </nav>
          <div className="account-slot">
            {!user ? (
              <button className="btn-login" type="button" onClick={() => requireLogin()}>Đăng nhập</button>
            ) : (
              <div className="chip-account" onClick={doLogout}>
                <span className="chip-avatar">{user.fullName.charAt(0).toUpperCase()}</span>
                <span>{user.fullName}</span>
                <span className={`badge ${ROLE_BADGE[user.role]?.cls || 'badge-gray'}`}>{ROLE_BADGE[user.role]?.label || user.role}</span>
              </div>
            )}
          </div>
          <button className="hamburger" aria-label="Menu" type="button" onClick={() => setNavOpen((o) => !o)}>
            <Icon name={navOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </header>
      <main className="app">{children}</main>
      <footer className="site-footer">
        <p>FOYER — Hệ Thống Đặt Vé Xem Phim &amp; Sơ Đồ Ghế Ngồi</p>
      </footer>
    </>
  );
}
