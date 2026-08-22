/* ============================================================
   BUTTON — one button component for the whole app
   Usage:
     <Button variant="primary">Save</Button>
     <Button variant="secondary" size="sm" onClick={...}>Cancel</Button>
   Variants: primary | secondary | ghost | danger | danger-outline | success
   ============================================================ */

export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  type = 'button',
  disabled = false,
  onClick,
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' && 'btn-sm',
    size === 'lg' && 'btn-lg',
    block && 'btn-block',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}