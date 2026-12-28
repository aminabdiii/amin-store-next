"use client";
import type { Swiper as SwiperInstance } from "swiper";
import type { Product } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import { useState } from "react";
import { Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import ProductImage from "../../ui/ProductImage";
import "swiper/css";

export default function ThumbSwiper({ product, locale }: { product: Product; locale: Locale }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const { images, title } = product;
  if (!images?.length) return <ProductImage className="product-shot w-full" alt={title} />;
  return (
    <div className="grid min-w-0 gap-4">
      <Swiper
        className="w-full"
        spaceBetween={12}
        modules={[Keyboard]}
        keyboard
        enabled={images.length > 1}
        onSwiper={setSwiper}
        onSlideChange={(s) => setActive(s.activeIndex)}
      >
        {images.map(({ url }, i) => (
          <SwiperSlide key={i}>
            <ProductImage
              className="product-shot w-full"
              src={url}
              alt={title}
              loading={i ? "lazy" : "eager"}
            />
          </SwiperSlide>
        ))}
      </Swiper>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {images.map(({ url }, i) => (
            <button
              type="button"
              key={i}
              className="w-16 rounded-2xl border-2 border-transparent aria-current:border-current sm:w-20"
              aria-label={(locale === "fa" ? "تصویر " : "Image ") + (i + 1).toLocaleString(locale)}
              aria-current={i === active ? "true" : undefined}
              onClick={() => swiper?.slideTo(i)}
            >
              <ProductImage className="product-shot w-full" src={url} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
