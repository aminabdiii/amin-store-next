import Link from "next/link";

export default function MissingPersianPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold">صفحه پیدا نشد</h1>
      <Link href="/fa/products" className="rounded-xl bg-violet-500 px-5 py-3 text-white">
        بازگشت به محصولات
      </Link>
    </section>
  );
}
