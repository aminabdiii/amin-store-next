import { getImageProps } from "next/image";
import { HiOutlineRocketLaunch } from "react-icons/hi2";
import desktop from "../../../public/hero.webp";
import mobile from "../../../public/hero-mobile.webp";

export default function HeroSection() {
  const { props: wide } = getImageProps({ src: desktop, alt: "", sizes: "100vw" });
  const { props: narrow } = getImageProps({
    src: mobile, alt: "", sizes: "(max-width: 400px) 100vw, 384px",
    fetchPriority: "high", loading: "eager",
  });
  return (
    <section className="relative isolate mx-auto md:min-h-dvh">
      <div className="flex flex-col gap-5 px-5 pt-10 sm:gap-7 md:pt-14 lg:pt-20">
        <h1 className="text-center text-3xl font-bold uppercase tracking-widest xs:text-4xl sm:text-5xl lg:text-6xl">
          Hello world<span className="sr-only">, welcome to Amin Store</span>
        </h1>
        <picture className="mx-auto block w-full max-w-sm md:absolute md:inset-0 md:-z-10 md:max-w-none">
          <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes={wide.sizes} />
          <img {...narrow} alt="" className="h-auto w-full md:h-full md:object-cover" />
        </picture>
        <p className="mx-auto max-w-xl text-pretty text-center text-sm font-medium leading-6 xs:text-lg xs:!leading-8 sm:text-xl">
          Welcome to AMIN STORE! Discover a wide range of top-quality products
          at unbeatable prices. Enjoy fast delivery and excellent customer service.
        </p>
        <div className="flex justify-center">
          <a href="#last-products" className="flex items-center gap-3 rounded-full bg-gradient-to-r from-[#663dff] to-[#aa00ff] px-3 py-1 text-base font-medium uppercase text-white xs:text-xl sm:text-2xl">
            <HiOutlineRocketLaunch aria-hidden />
            Get started
            <HiOutlineRocketLaunch aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
