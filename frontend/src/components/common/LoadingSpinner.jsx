export default function LoadingSpinner({ size = 'md', center = false, label = 'Loading…' }) {
  const spinner = (
    <span
      className={`spinner spinner-${size}`}
      role="status"
      aria-label={label}
    />
  )
  if (center) return <div className="spinner-center">{spinner}</div>
  return spinner
}
