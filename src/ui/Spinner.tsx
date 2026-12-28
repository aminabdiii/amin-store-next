export default function Spinner() {
  return (
    <span
      role="status"
      aria-label="Loading"
      className="inline-block size-5 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
    />
  );
}
