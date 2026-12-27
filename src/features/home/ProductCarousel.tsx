"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import type { ReactNode } from "react";
import "swiper/css";
import "swiper/css/pagination";

export default function ProductCarousel({ cards }: { cards: ReactNode[] }) {
  if (!cards.length) return null;
  return (
    <Swiper
      className="store-carousel relative mt-5 !px-1 !pb-7 [&_.swiper-wrapper]:items-stretch"
      modules={[A11y, Keyboard, Pagination]}
      keyboard
      spaceBetween={20}
      pagination={{ clickable: true }}
      breakpoints={{
        0: { slidesPerView: 1 },
        380: { slidesPerView: 2 },
        640: { slidesPerView: 3 },
        850: { slidesPerView: 4 },
      }}
    >
      {cards.map((card, index) => (
        <SwiperSlide key={index} className="main-swiper !h-auto hover:z-20">
          {card}
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
