"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import LoginForm from "@/components/auth/LoginForm";
import LoginMascot from "@/components/auth/LoginMascot";
import type { AuthUser } from "@/services/auth";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onJoin?: () => void;
  onLoginSuccess?: (user: AuthUser) => void;
};

export default function LoginModal({
  open,
  onClose,
  onJoin,
  onLoginSuccess,
}: LoginModalProps) {
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setUsernameFocused(false);
      setPasswordFocused(false);
      setPasswordVisible(false);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-100 flex items-center justify-center bg-[#101A15]/70 p-3 backdrop-blur-md sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="WAYPOINT member login"
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex h-[min(610px,88dvh)] w-full max-w-4xl flex-col overflow-hidden bg-[#F1EFE4] shadow-[0_30px_100px_rgba(0,0,0,0.35)]"
          >
            {/* Background atmosphere */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 20% 50%, rgba(217,164,65,0.09), transparent 55%)",
              }}
            />

            {/* Header */}
            <header className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#183D30]/10 px-6 sm:px-9">
              <div className="text-xl font-bold tracking-tight text-[#183D30]">
                WAYPOINT<span className="text-[#D9A441]">.</span>
              </div>

              <span className="hidden text-[10px] font-semibold tracking-[0.25em] text-[#718078] sm:block">
                MEMBER ACCESS / TN
              </span>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close login"
                className="flex size-9 items-center justify-center border border-[#183D30]/10 bg-[#204D3D] text-[#F1EFE4] shadow-[0_5px_15px_rgba(24,61,48,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#204D3D] hover:shadow-[0_8px_20px_rgba(24,61,48,0.18)] active:translate-y-0"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </header>

            {/* Main layout */}
            <main className="relative z-10 grid min-h-0 flex-1 grid-cols-1 grid-rows-1 lg:grid-cols-[0.85fr_1.15fr]">
              {/* Desktop mascot side */}
              <section className="relative hidden min-h-0 items-center justify-center overflow-hidden px-4 lg:flex lg:px-5">
                <div className="pointer-events-none absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#183D30]/[0.035] blur-3xl" />

                <div className="relative z-10 h-92.5 w-full max-w-85">
                  <LoginMascot
                    watching={usernameFocused}
                    passwordFocused={passwordFocused}
                    passwordVisible={passwordVisible}
                  />
                </div>

                <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold tracking-[0.2em] text-[#89938B]">
                  CONNECTING TUNISIA, ONE ROUTE AT A TIME.
                </div>
              </section>

              {/* Form side */}
              <section className="relative flex min-h-0 items-center justify-center px-6 py-5 sm:px-10 lg:py-6 lg:pr-14">
                <div className="w-full max-w-97.5">
                  <LoginForm
                    onUsernameFocusChange={setUsernameFocused}
                    onPasswordFocusChange={setPasswordFocused}
                    onPasswordVisibilityChange={setPasswordVisible}
                    mascotWatching={usernameFocused}
                    mascotPasswordFocused={passwordFocused}
                    mascotPasswordVisible={passwordVisible}
                    onJoin={onJoin}
                    onLoginSuccess={(user) => {
                      onLoginSuccess?.(user);
                      onClose();
                    }}
                  />
                </div>
              </section>
            </main>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
