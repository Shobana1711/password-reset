// Small inline alert (type: 'danger' | 'success')
export default function Alert({ type, children }) {
  const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill';
  return (
    <div className={`glass-alert ${type}`} role="alert">
      <i className={`bi ${icon}`}></i>
      <span>{children}</span>
    </div>
  );
}
