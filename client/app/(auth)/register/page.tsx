"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import RegisterModal from "@/components/auth/RegisterModal";
import { useAuth } from "@/contexts/AuthContext";
import type { AuthUser } from "@/services/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const [open, setOpen] = useState(true);
  const completedRef = useRef(false);

  function handleRegisterSuccess(user: AuthUser) {
    completedRef.current = true;
    setAuthenticatedUser(user);

    if (user.role === "provider") {
      router.replace("/provider");
    } else {
      router.replace("/discover");
    }
  }

  return (
    <RegisterModal
      open={open}
      onClose={() => {
        if (!completedRef.current) {
          router.replace("/");
        }
      }}
      onRegisterSuccess={handleRegisterSuccess}
    />
  );
}
