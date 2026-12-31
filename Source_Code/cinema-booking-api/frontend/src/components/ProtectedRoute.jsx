import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/** roles=null -> bất kỳ ai đã đăng nhập cũng không đủ, route công khai (không dùng ở đây).
 *  roles=[...] -> chỉ các vai trò này được vào; sai vai trò/ chưa đăng nhập -> về trang chủ + toast. */
export default function ProtectedRoute({ roles, children }) {
  const { user, ready, requireLogin } = useAuth();
  const toast = useToast();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      toast('warn', 'Vui lòng đăng nhập để truy cập trang này');
      requireLogin();
    } else if (!roles.includes(user.role)) {
      toast('warn', 'Bạn không có quyền truy cập trang này');
    }
  }, [ready, user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
