"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiCamera, FiHeadphones, FiWatch } from "react-icons/fi";
import { catalogPath, type Locale } from "@/routing/paths";
import styles from "./home.module.css";

const campaigns = [
  {
    image: "sound",
    icon: FiHeadphones,
    en: { label: "Audio essentials", title: ["Sound you", "can feel."], action: "Shop audio" },
    fa: { label: "دنیای صدا", title: ["صدا را", "حس کن."], action: "خرید هدفون" },
    slug: "audio",
    search: "headphone",
  },
  {
    image: "camera",
    icon: FiCamera,
    en: { label: "Photography", title: ["Find your", "focus."], action: "Shop cameras" },
    fa: { label: "عکاسی", title: ["لحظه را", "ثبت کن."], action: "خرید دوربین" },
    slug: "cameras",
    search: "camera",
  },
  {
    image: "watch",
    icon: FiWatch,
    en: { label: "Wearables", title: ["Keep your", "pace."], action: "Shop watches" },
    fa: { label: "ساعت هوشمند", title: ["با زمان", "همگام شو."], action: "خرید ساعت" },
    slug: "watches",
    search: "watch",
  },
];

export default function HeroSection({ slugs, locale }: { slugs: string[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const campaign = campaigns[index];
  const copy = campaign[locale];
  const fa = locale === "fa";
  const href = slugs.includes(campaign.slug)
    ? catalogPath(locale, campaign.slug)
    : catalogPath(locale) + "?s=" + campaign.search;
  function step(direction: number) {
    setIndex((current) => (current + direction + campaigns.length) % campaigns.length);
  }

  return (
    <section
      data-image={campaign.image}
      className={styles.hero}
      aria-label={fa ? "پیشنهادهای فروشگاه" : "Featured collections"}
      aria-roledescription={fa ? "اسلایدها" : "carousel"}
    >
      <picture>
        {campaign.image === "sound" && (
          <source media="(max-width: 680px)" srcSet="/campaigns/sound-mobile.webp" />
        )}
        <Image
          className={styles.image}
          src={`/campaigns/${campaign.image}.webp`}
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          alt=""
        />
      </picture>
      <div className={styles.message} aria-live="polite" aria-atomic="true">
        <p>
          <campaign.icon aria-hidden />
          {copy.label}
        </p>
        <h1>
          {copy.title[0]}
          <br />
          {copy.title[1]}
        </h1>
        <Link href={href} className="action hero-action">
          {copy.action}
          <FiArrowRight className="rtl:rotate-180" />
        </Link>
      </div>
      <div className={styles.indicators}>
        {campaigns.map((item, i) => (
          <button
            key={item.slug}
            aria-label={item[locale].label}
            aria-current={index === i}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <div className={styles.arrows}>
        <button
          className="icon-btn"
          aria-label={fa ? "پیشنهاد قبلی" : "Previous collection"}
          onClick={() => step(-1)}
        >
          <FiArrowLeft className="rtl:rotate-180" />
        </button>
        <button
          className="icon-btn"
          aria-label={fa ? "پیشنهاد بعدی" : "Next collection"}
          onClick={() => step(1)}
        >
          <FiArrowRight className="rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
}
