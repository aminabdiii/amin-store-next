export default function Container({ children, className = "" }) {
  return <div className={`shell page-content ${className}`}>{children}</div>;
}
