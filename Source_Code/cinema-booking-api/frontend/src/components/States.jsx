import Icon from './Icon';

export function LoadingState() {
  return <div className="loading-state"><div className="spinner" />Đang tải dữ liệu...</div>;
}

export function EmptyState({ icon = 'frame', text, children }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name={icon} size={30} /></div><p>{text}</p>{children}</div>;
}
