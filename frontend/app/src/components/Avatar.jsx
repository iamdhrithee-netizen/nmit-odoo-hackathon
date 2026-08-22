/* ============================================================
   AVATAR — initials circle, color picked from the name
   Usage: <Avatar name="Aarav Sharma" size="md" />
   ============================================================ */

const COLORS = [
  '#4f46e5', // indigo
  '#7c3aed', // violet
  '#0e7090', // teal-blue
  '#b45309', // amber-brown
  '#047857', // green
  '#be185d', // pink
];

function initialsOf(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export default function Avatar({ name, size = 'md', ring = false }) {
  const color =
    COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];

  return (
    <span
      className={`avatar avatar-${size}${ring ? ' avatar-ring' : ''}`}
      style={{ backgroundColor: color }}
      role="img"
      aria-label={name}
    >
      {initialsOf(name)}
    </span>
  );
}