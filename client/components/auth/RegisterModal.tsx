"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { X } from "lucide-react";

import RegisterForm from "@/components/auth/RegisterForm";
import type { AuthUser } from "@/services/auth";

type AccountType = "customer" | "provider";

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
  onRegisterSuccess?: (user: AuthUser) => void;
};

const spring = {
  type: "spring" as const,
  stiffness: 180,
  damping: 25,
};

export default function RegisterModal({
  open,
  onClose,
  onRegisterSuccess,
}: RegisterModalProps) {
  const [accountType, setAccountType] = useState<AccountType>("customer");

  const isProvider = accountType === "provider";

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setAccountType("customer");
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-100 flex items-center justify-center bg-[#101A15]/70 p-3 backdrop-blur-md sm:p-5 md:p-8 lg:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex h-[min(820px,92dvh)] min-h-0 w-full max-w-345 overflow-hidden bg-[#F1EFE4] shadow-[0_30px_100px_rgba(0,0,0,0.35)] md:h-[min(720px,calc(100dvh-4rem))] md:max-w-240 lg:h-[min(820px,92dvh)] lg:max-w-345"
          >
            {/* FIXED CLOSE BUTTON */}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close registration"
              className={`absolute left-3 top-3 z-50 flex size-8 items-center justify-center border transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 md:left-auto md:right-3 md:top-3 md:size-8 lg:right-5 lg:top-5 lg:size-10  ${
                isProvider
                  ? "border-[#183D30]/10 bg-[#F1EFE4] text-[#183D30] shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:bg-white"
                  : "border-white/10 bg-[#183D30] text-[#F1EFE4] shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:bg-[#204d3d]"
              }`}
            >
              <X size={18} strokeWidth={1.5} />
            </button>

            <LayoutGroup id="register-modal">
              <div
                className={`flex h-full min-h-0 w-full flex-col md:flex-row ${
                  isProvider ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* BRAND PANEL */}

                <motion.section
                  layout
                  transition={{ layout: spring }}
                  className={`relative hidden min-h-47.5 w-full flex-col justify-between overflow-hidden p-7 transition-colors duration-700 sm:p-8 md:flex md:min-h-0 md:w-1/2 md:p-5 lg:h-full lg:min-h-0 lg:w-1/2 lg:p-10 ${
                    isProvider
                      ? "bg-[#F1EFE4] text-[#183D30]"
                      : "bg-[#183D30] text-[#F1EFE4]"
                  }`}
                >
                  {/* TACTILE BACKGROUND GRADIENTS */}
                  <div
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${isProvider ? "opacity-100" : "opacity-100"}`}
                    style={{
                      background: isProvider
                        ? "radial-gradient(ellipse at bottom right, rgba(217,164,65,0.04) 0%, transparent 60%)"
                        : "radial-gradient(ellipse at top left, rgba(255,255,255,0.04) 0%, transparent 60%)",
                    }}
                  />

                  {/* DECORATIVE GEOMETRY (DIRECTION A: QUIET LUXURY) */}

                  {isProvider ? (
                    <>
                      {/* Fine Architectural Grid */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-60"
                        style={{
                          backgroundImage:
                            "linear-gradient(rgba(24,61,48,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(24,61,48,0.03) 1px, transparent 1px)",
                          backgroundSize: "40px 40px",
                        }}
                      />
                      {/* Editorial Corner Crop Marks */}
                      <svg
                        className="pointer-events-none absolute inset-0 size-full opacity-30"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M24 24 L24 40 M24 24 L40 24"
                          stroke="#183D30"
                          strokeWidth="1"
                        />
                        <path
                          d="M24 24 L24 40 M24 24 L40 24"
                          stroke="#183D30"
                          strokeWidth="1"
                          transform="translate(0, 100%)"
                          style={{ transformOrigin: "top left" }}
                        />
                        <path
                          d="M-24 24 L-24 40 M-24 24 L-40 24"
                          stroke="#183D30"
                          strokeWidth="1"
                          transform="translate(100%, 0)"
                          style={{ transformOrigin: "top right" }}
                        />
                      </svg>
                    </>
                  ) : (
                    <>
                      {/* Subtle Topographic Contour Lines */}
                      <svg
                        className="pointer-events-none absolute inset-0 size-full opacity-[0.04]"
                        viewBox="0 0 500 800"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        preserveAspectRatio="xMidYMid slice"
                      >
                        <path
                          d="M-100 200 C 150 150, 250 350, 450 250 S 650 100, 700 200"
                          stroke="#F1EFE4"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M-100 350 C 100 300, 300 500, 500 400 S 700 250, 750 350"
                          stroke="#F1EFE4"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M-100 500 C 150 450, 200 650, 400 550 S 600 400, 700 500"
                          stroke="#F1EFE4"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M-100 650 C 100 600, 350 800, 550 700 S 750 550, 800 650"
                          stroke="#F1EFE4"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </>
                  )}

                  {/* BRAND HEADER */}

                  <div
                    className={`relative z-10 flex items-center justify-between ${
                      isProvider ? "pt-12 lg:pt-12" : ""
                    }`}
                  >
                    <div className="text-xl font-bold tracking-tight">
                      WAYPOINT
                      <span
                        className={
                          isProvider ? "text-[#A77A24]" : "text-[#D9A441]"
                        }
                      >
                        .
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-semibold tracking-[0.25em] ${
                        isProvider ? "mt-2 text-[#9A742C]" : "text-[#D9A441]"
                      }`}
                    >
                      {isProvider ? "PARTNER NETWORK" : "YOUR NEXT JOURNEY"}
                    </span>
                  </div>

                  {/* BRAND MESSAGE */}

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={accountType}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="relative z-10 my-9 max-w-xl lg:my-0"
                    >
                      <div className="mb-7 flex items-center gap-3">
                        <span
                          className={`h-px w-9 ${
                            isProvider ? "bg-[#183D30]/40" : "bg-[#D9A441]/60"
                          }`}
                        />

                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${
                            isProvider ? "text-[#9A742C]" : "text-[#D9A441]"
                          }`}
                        >
                          {isProvider
                            ? "For the people who move"
                            : "Move with confidence"}
                        </span>
                      </div>

                      <h2 className="max-w-lg text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                        {isProvider ? (
                          <>
                            Your route.
                            <br />
                            Your{" "}
                            <span className="text-[#A77A24]">opportunity.</span>
                          </>
                        ) : (
                          <>
                            The journey
                            <br />
                            starts <span className="text-[#D9A441]">here.</span>
                          </>
                        )}
                      </h2>

                      <p
                        className={`mt-7 max-w-md text-sm leading-7 sm:text-base ${
                          isProvider ? "text-[#5D7063]" : "text-[#D4DFD5]"
                        }`}
                      >
                        {isProvider
                          ? "Turn the journeys you already make into opportunities. Connect with people looking for rides and deliveries."
                          : "Discover rides and deliveries across Tunisia. Compare routes and connect directly with the people moving."}
                      </p>

                      {/* ROUTE ILLUSTRATION */}

                      <div className="mt-10 max-w-md">
                        <svg
                          viewBox="0 0 440 125"
                          className="h-auto w-full"
                          fill="none"
                          aria-hidden="true"
                        >
                          {/* Subtle background track */}
                          <path
                            d="M12 91 C85 91 65 24 145 40 S231 112 288 65 S360 10 428 27"
                            stroke={isProvider ? "#183D30" : "#F1EFE4"}
                            strokeWidth="1"
                            opacity=".08"
                          />

                          {/* Animated premium route line */}
                          <motion.path
                            d="M12 91 C85 91 65 24 145 40 S231 112 288 65 S360 10 428 27"
                            stroke={isProvider ? "#A77A24" : "#D9A441"}
                            strokeWidth="1.25"
                            strokeDasharray="4 8"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{
                              pathLength: 1,
                              opacity: 0.9,
                              strokeDashoffset: [0, -24],
                            }}
                            transition={{
                              pathLength: { duration: 1.2, ease: "easeOut" },
                              opacity: { duration: 0.8 },
                              strokeDashoffset: {
                                duration: 20,
                                repeat: Infinity,
                                ease: "linear",
                              },
                            }}
                          />

                          {/* Elegant Nodes */}
                          <circle
                            cx="12"
                            cy="91"
                            r="3.5"
                            fill={isProvider ? "#A77A24" : "#D9A441"}
                          />
                          <circle
                            cx="12"
                            cy="91"
                            r="8"
                            stroke={isProvider ? "#A77A24" : "#D9A441"}
                            strokeWidth="0.5"
                            opacity=".3"
                          />

                          <circle
                            cx="428"
                            cy="27"
                            r="3.5"
                            fill={isProvider ? "#A77A24" : "#D9A441"}
                          />
                          <circle
                            cx="428"
                            cy="27"
                            r="8"
                            stroke={isProvider ? "#A77A24" : "#D9A441"}
                            strokeWidth="0.5"
                            opacity=".3"
                          />

                          {/* Intermediate subtle waypoints */}
                          <circle
                            cx="145"
                            cy="40"
                            r="1.5"
                            fill={isProvider ? "#183D30" : "#F1EFE4"}
                            opacity=".4"
                          />
                          <circle
                            cx="288"
                            cy="65"
                            r="1.5"
                            fill={isProvider ? "#183D30" : "#F1EFE4"}
                            opacity=".4"
                          />
                        </svg>

                        <div
                          className={`mt-2 flex justify-between text-[9px] font-semibold tracking-[0.2em] ${
                            isProvider ? "text-[#718477]" : "text-[#AFC0B3]"
                          }`}
                        >
                          <span>TUNIS</span>
                          <span>YOUR DESTINATION</span>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* BRAND FOOTER */}

                  <div
                    className={`relative z-10 hidden items-center justify-between border-t pt-5 text-[10px] tracking-[0.15em] lg:flex ${
                      isProvider
                        ? "border-[#183D30]/10 text-[#718477]"
                        : "border-white/10 text-[#C5D2C8]"
                    }`}
                  >
                    <span>CONNECTING TUNISIA, ONE ROUTE AT A TIME.</span>

                    <span
                      className={
                        isProvider ? "text-[#A77A24]" : "text-[#D9A441]"
                      }
                    >
                      TN / 01
                    </span>
                  </div>
                </motion.section>

                {/* FORM PANEL */}

                <motion.section
                  layout
                  transition={{ layout: spring }}
                  className={`relative flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-6 py-6 transition-colors duration-700 sm:px-10 sm:py-8 md:w-1/2 md:flex-none md:px-5 md:py-5 lg:h-full lg:w-1/2 lg:flex-1 lg:overflow-hidden lg:px-10 lg:py-7 ${
                    isProvider
                      ? "bg-[#183D30] shadow-[-1px_0_0_rgba(255,255,255,0.05)]"
                      : "bg-[#F1EFE4] shadow-[-1px_0_0_rgba(24,61,48,0.05)]"
                  }`}
                >
                  <RegisterForm
                    accountType={accountType}
                    onAccountTypeChange={setAccountType}
                    onSuccess={(user) => {
                      onRegisterSuccess?.(user);
                      onClose();
                    }}
                  />
                </motion.section>
              </div>
            </LayoutGroup>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
