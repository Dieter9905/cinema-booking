const PATHS = {
  frame: 'M4 4h16v16H4z M8 8h8v8H8z',
  alert: 'M12 3l10 18H2L12 3z M12 10v4 M12 17.3v.1',
  calendar: 'M4 6h16v15H4z M4 10h16 M8 3v5 M16 3v5',
  ticket: 'M3 9a2 2 0 0 1 0-4h18a2 2 0 0 1 0 4 2 2 0 0 0 0 4 2 2 0 0 1 0 4H3a2 2 0 0 1 0-4 2 2 0 0 0 0-4z M9 5v13',
  door: 'M6 3h9v18H6z M15 3l4 1.4v15.2L15 21 M11 12v.1',
  compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M15 9l-4.5 1.5L9 15l4.5-1.5z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5 21a7 7 0 0 1 14 0',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  close: 'M5 5l14 14 M19 5L5 19',
};

export default function Icon({ name, size = 18, className }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
