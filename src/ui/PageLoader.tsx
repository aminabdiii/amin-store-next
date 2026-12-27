export default function PageLoader() {
  return (
    <div role="status" className="flex min-h-[16rem] items-center justify-center">
      <span aria-hidden className="size-12 rounded-full border-4 border-violet-100 border-t-violet-500 motion-safe:animate-spin" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
