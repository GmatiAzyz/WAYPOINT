"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getMe } from "@/services/auth";

export default function ProviderAuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAccess = async () => {
      try {
        const user = await getMe();

        if (!active) return;

        if (user.role !== "provider") {
          router.replace("/discover");
          return;
        }

        setChecking(false);
      } catch {
        if (active) {
          router.replace("/");
        }
      }
    };

    checkAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#F3F1E8]">
        <div className="text-sm font-medium text-[#183D32]">
          Checking your session...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
