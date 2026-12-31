import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';

export default function NotFound() {
  return <EmptyState icon="compass" text="Không tìm thấy trang"><Link className="btn" to="/">Về trang chủ</Link></EmptyState>;
}
