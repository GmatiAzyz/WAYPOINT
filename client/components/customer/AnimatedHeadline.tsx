
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const SECOND_PHRASE = "Your way.";

export default function AnimatedHeadline() {
  const [typedText, setTypedText] = useState("");
  const [typingStarted, setTypingStarted] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setTypedText(SECOND_PHRASE);
      setTypingStarted(true);
      return;
    }

    let index = 0;
    let typingInterval: ReturnType<typeof setInterval> | undefined;

    const startTyping = setTimeout(() => {
      setTypingStarted(true);

      typingInterval = setInterval(() => {
        index += 1;
        setTypedText(SECOND_PHRASE.slice(0, index));

        if (index >= SECOND_PHRASE.length) {
          clearInterval(typingInterval);
        }
      }, 95);
    }, 2150);

    return () => {
      clearTimeout(startTyping);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [shouldReduceMotion]);

  const typingFinished = typedText.length === SECOND_PHRASE.length;

  return (
    <motion.h1
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.83,
        delay: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="whitespace-nowrap text-[clamp(3.5rem,7.5vw,8rem)] font-semibold leading-[0.95] tracking-[-0.075em] text-forest"
    >
      <span>Your route.</span>{" "}
      <span className="relative inline-block text-primary">
        <span className="invisible">Your way.</span>

        <span className="absolute inset-0">
          {typedText}
          {typingStarted && !typingFinished && !shouldReduceMotion && (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 0, 1] }}
              transition={{
                duration: 0.7,
                repeat: Infinity,
                ease: "linear",
              }}
              className="ml-1 inline-block h-[0.78em] w-3 translate-y-[0.04em] bg-[#D49A38]"
            />
          )}
        </span>
      </span>
    </motion.h1>
  );
}
