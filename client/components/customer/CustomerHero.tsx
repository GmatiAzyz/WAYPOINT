"use client";


import { motion, useReducedMotion } from "motion/react";
import Map from "./Map";
import SearchForm from "./SearchForm";
import AnimatedHeadline from "./AnimatedHeadline";
import TypingText from "./TypingText";

export default function CustomerHero() {
  const shouldReduceMotion = useReducedMotion();

  const initial = shouldReduceMotion ? false : { opacity: 0, y: 18 };

  return (
    <section className="relative w-full overflow-x-clip pb-4 pt-14 lg:pb-4 lg:pt-14">
      {/* Map background */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-visible lg:block">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.35, ease: "easeOut" }}
          className="absolute -right-100 -top-8 h-174 w-[92%]"
        >
          <Map />
        </motion.div>

        <div className="absolute inset-0" />
      </div>

      {/* Hero content */}
      <div className="relative z-10 mx-auto w-full max-w-(--content-max-width) px-(--page-padding)">
        <div className="relative max-w-6xl py-4">
          {/* Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-6 text-sm font-semibold uppercase tracking-[0.22em] text-primary"
          >
            <TypingText
              text="A better way to move"
              delay={300}
              speed={55}
              cursorWidth="2px"
            />
          </motion.p>

          <AnimatedHeadline />

          {/* Supporting paragraph */}

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-7 max-w-4xl text-lg leading-8 text-muted lg:text-xl lg:leading-9"
          >
            Find rides and delivery providers already heading your way. Compare
            routes, choose what works for you, and connect directly.
          </motion.p>
        </div>
      </div>

      {/* Search */}
      <motion.div
        initial={initial}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.8,
          delay: 2,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-20 mx-auto mt-4 w-full max-w-(--content-max-width) px-(--page-padding) pb-10 lg:mt-8"
      >
        <p className="mb-8 text-xs font-medium tracking-wide text-muted">
          Connecting existing routes across Tunisia
        </p>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-16 bottom-6 -z-10 h-16 rounded-full bg-forest/15 blur-2xl"
        />

        <SearchForm />
      </motion.div>
    </section>
  );
}
