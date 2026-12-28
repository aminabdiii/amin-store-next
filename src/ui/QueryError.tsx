import type { Locale } from "@/routing/paths";
function QueryError({ onRetry, locale = "en" }: { onRetry: () => unknown; locale?: Locale }) {
  return (
    <section role="alert" className="empty-state mx-auto my-6 max-w-xl">
      <p>
        {locale === "fa"
          ? "بارگیری صفحه انجام نشد. دوباره تلاش کنید."
          : "We couldn't load this page. Please try again."}
      </p>
      <button type="button" onClick={() => onRetry()} className="action">
        {locale === "fa" ? "تلاش دوباره" : "Try again"}
      </button>
    </section>
  );
}

export default QueryError;
