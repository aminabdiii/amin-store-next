import StoreHeader from "@/ui/StoreHeader";
import Footer from "@/ui/Footer";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHeader />
      <main id="main-content" className="relative min-h-[65dvh]">
        {children}
      </main>
      <Footer />
    </>
  );
}
