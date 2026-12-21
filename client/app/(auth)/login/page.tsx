"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import LoginModal from "@/components/auth/LoginModal";
import { useAuth } from "@/contexts/AuthContext";
import type { AuthUser } from "@/services/auth";

export default function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const [open, setOpen] = useState(true);
  const completedRef = useRef(false);

  function handleLoginSuccess(user: AuthUser) {
    completedRef.current = true;
    setAuthenticatedUser(user);

    if (user.role === "provider") {
      router.replace("/provider");
    } else if (user.role === "admin") {
      router.replace("/admin");
    } else {
      router.replace("/discover");
    }
  }

  return (
    <LoginModal
      open={open}
      onClose={() => {
        if (!completedRef.current) {
          router.replace("/");
        }
      }}
      onJoin={() => router.replace("/register")}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}
