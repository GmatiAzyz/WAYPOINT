import type { ReactNode } from "react";
import ProviderFloatingNav from "@/components/provider/ProviderFloatingNav";

export default function ProviderLayout({ children }: { children: ReactNode }) {
  return (
    <main className="h-dvh w-full overflow-hidden bg-[#F3F1E8] text-[#183D32]">
      <ProviderFloatingNav />

      <div className="mx-auto h-full min-h-0 w-full min-w-0 overflow-hidden transition-[padding] duration-300 ease-out peer-hover/provider-nav:pl-45">
        {" "}
        {children}
      </div>
    </main>
  );
}
