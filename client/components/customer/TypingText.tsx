"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type TypingTextProps = {
  text: string;
  delay?: number;
  speed?: number;
  cursorWidth?: string;
  className?: string;
};

export default function TypingText({
  text,
  delay = 0,
  speed = 55,
  cursorWidth = "2px",
  className = "",
}: TypingTextProps) {
  const [typedText, setTypedText] = useState("");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setTypedText(text);
      return;
    }

    let index = 0;
    let interval: ReturnType<typeof setInterval> | undefined;

    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        index += 1;
        setTypedText(text.slice(0, index));

        if (index >= text.length) {
          clearInterval(interval);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [text, delay, speed, shouldReduceMotion]);

  const finished = typedText.length === text.length;

  return (
    <span className={className}>
      <span className="invisible">{text}</span>
      <span className=" inline-block align-top">
        <span className="absolute left-0 top-0 whitespace-nowrap">
          {typedText}
          {!finished && !shouldReduceMotion && (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 0, 1] }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ width: cursorWidth }}
              className="ml-1 inline-block h-[0.85em] translate-y-[0.04em] bg-[#D49A38]"
            />
          )}
        </span>
      </span>
    </span>
  );
}
