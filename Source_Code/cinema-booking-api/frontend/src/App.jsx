import { Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Shell from './components/Shell';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import Seats from './pages/Seats';
import BookingDetail from './pages/BookingDetail';
import MyTickets from './pages/MyTickets';
import Counter from './pages/Counter';
import Checkin from './pages/Checkin';
import AdminMovies from './pages/admin/AdminMovies';
import AdminShowtimes from './pages/admin/AdminShowtimes';
import AdminRooms from './pages/admin/AdminRooms';
import AdminStaff from './pages/admin/AdminStaff';
import AdminCustomers from './pages/admin/AdminCustomers';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
        <Route path="/seats/:showtimeId" element={<Seats />} />
        <Route path="/booking/:id" element={<BookingDetail />} />
        <Route path="/my-tickets" element={<ProtectedRoute roles={['CUSTOMER']}><MyTickets /></ProtectedRoute>} />
        <Route path="/counter" element={<ProtectedRoute roles={['STAFF', 'ADMIN']}><Counter /></ProtectedRoute>} />
        <Route path="/checkin" element={<ProtectedRoute roles={['STAFF', 'ADMIN']}><Checkin /></ProtectedRoute>} />
        <Route path="/admin/movies" element={<ProtectedRoute roles={['ADMIN']}><AdminMovies /></ProtectedRoute>} />
        <Route path="/admin/showtimes" element={<ProtectedRoute roles={['ADMIN']}><AdminShowtimes /></ProtectedRoute>} />
        <Route path="/admin/rooms" element={<ProtectedRoute roles={['ADMIN']}><AdminRooms /></ProtectedRoute>} />
        <Route path="/admin/staff" element={<ProtectedRoute roles={['ADMIN']}><AdminStaff /></ProtectedRoute>} />
        <Route path="/admin/customers" element={<ProtectedRoute roles={['ADMIN']}><AdminCustomers /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AuthModal />
    </Shell>
  );
}
