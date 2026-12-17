import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

const AUTOPLAY = { delay: 5000, disableOnInteraction: false };

// The interactive carousel, split out of HeroSlider so Swiper's JS, CSS and its
// forced full-page layout on init stay out of the homepage's initial load.
// HeroSlider mounts this on the visitor's first interaction (or after 10s) —
// the same moment autoplay used to start — and shows a static slide 1 until then.
// `swiperRef` gives HeroSlider the instance (a 3D slide holds autoplay while
// it turns). `goTo` slides on to that slide once mounted, e.g. slide 2 when
// slide 1 finished its turn before the carousel went live. HeroSlider draws
// its own dots, progress and pause button, so Swiper's pagination isn't used.
export default function HeroSwiper({ slides, renderSlide, prevRef, nextRef, minHeight, swiperRef, goTo, holdAutoplay, onSlideChange, onAutoplayTimeLeft }) {
  const [active, setActive] = useState(goTo == null ? 0 : -1);
  return (
    <Swiper
      modules={[Navigation, Autoplay]}
      navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
      onSwiper={(swiper) => {
        if (swiperRef) swiperRef.current = swiper;
        setTimeout(() => {
          if (swiper.destroyed) return;
          if (swiper.params && swiper.navigation) {
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
            swiper.navigation.init();
            swiper.navigation.update();
          }
          if (holdAutoplay?.()) swiper.autoplay.stop();
          if (goTo != null) swiper.slideToLoop(goTo);
        });
      }}
      onSlideChange={(swiper) => {
        setActive(swiper.realIndex);
        onSlideChange?.(swiper);
      }}
      onAutoplayTimeLeft={onAutoplayTimeLeft}
      autoplay={AUTOPLAY}
      loop={true}
      // Its ResizeObserver fires once as the carousel replaces the static hero
      // and snaps back to slide 1 after `goTo` has moved on; window resizes
      // are still handled.
      resizeObserver={false}
      className="w-full"
      style={{ minHeight }}
    >
      {slides.map((slide, index) => (
        <SwiperSlide key={index}>{renderSlide(slide, index, index === active)}</SwiperSlide>
      ))}
    </Swiper>
  );
}
