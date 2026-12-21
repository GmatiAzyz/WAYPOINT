"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";

type LoginMascotProps = {
  watching: boolean;
  passwordFocused: boolean;
  passwordVisible: boolean;
};

export default function LoginMascot({
  watching,
  passwordFocused,
  passwordVisible,
}: LoginMascotProps) {
  const pose = passwordFocused
    ? passwordVisible
      ? "peeking"
      : "covering"
    : watching
      ? "watching"
      : "idle";

  const images = {
    idle: "/images/mascot/waypoint-idle.png",
    watching: "/images/mascot/waypoint-watching.png",
    covering: "/images/mascot/waypoint-covering-eyes.png",
    peeking: "/images/mascot/waypoint-peeking.png",
  };

  // Define physical "squash and stretch" variants for each pose
  const poseVariants = useMemo(
    () => ({
      idle: {
        initial: { scale: 0.95, y: 5 },
        animate: { scale: [0.95, 1.02, 1], y: [5, -2, 0] }, // Gentle pop up
      },
      watching: {
        initial: { scale: 0.98, y: 2, rotate: -2 },
        animate: { scale: 1, y: 0, rotate: 0 }, // Slight lean in
      },
      covering: {
        initial: { scale: 1.05, y: -5 }, // Starts stretched/high
        animate: { scale: [1.05, 0.92, 0.95], y: [-5, 8, 5] }, // Squashes down to hide
      },
      peeking: {
        initial: { scale: 0.9, y: 10 }, // Starts squashed/low
        animate: { scale: [0.9, 1.05, 1], y: [10, -4, 0] }, // Stretches up to peek
      },
    }),
    [],
  );

  const currentVariant = poseVariants[pose];

  return (
    <div className="relative mx-auto h-full w-full">
      {/* Continuous subtle breathing animation on the wrapper */}
      <motion.div
        className="absolute inset-0 h-full w-full"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <AnimatePresence mode="popLayout">
          <motion.img
            key={pose}
            src={images[pose]}
            alt="WAYPOINT bear mascot"
            draggable={false}
            className="absolute inset-0 h-full w-full select-none object-contain"
            // Apply the physical squash/stretch variants
            initial={currentVariant.initial}
            animate={currentVariant.animate}
            exit={{
              opacity: 0,
              scale: 0.9,
              y: 10,
              transition: { duration: 0.1 }, // Fast exit so it doesn't linger
            }}
            transition={{
              // Make opacity nearly instant so it doesn't look like a crossfade
              opacity: { duration: 0.05 },
              // Use a custom bezier curve for a "springy" physical feel
              scale: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
              y: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
              rotate: { duration: 0.4, ease: "easeOut" },
            }}
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
