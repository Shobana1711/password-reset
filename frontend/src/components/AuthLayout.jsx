// Shared wrapper: coloured background + centered card.
// variant "navy" (default): indigo page + pink card  -> Login / Forgot / Reset
// variant "pink":           pink page + indigo card  -> Register
export default function AuthLayout({ children, variant = 'navy' }) {
  return (
    <div className={`theme-${variant}`}>
      <div className="auth-bg">
        <span className="blob-1"></span>
        <span className="blob-2"></span>
        <span className="blob-3"></span>
      </div>
      <div className="container d-flex justify-content-center align-items-center min-vh-100 py-4 px-3">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}
