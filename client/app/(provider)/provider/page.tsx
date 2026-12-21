"use client";

import ProviderOverview from "@/components/provider/ProviderOverview";
import ProviderAuthGuard from "@/components/auth/ProviderAuthGuard";

export default function ProviderDashboardPage() {
  return (
    <ProviderAuthGuard>
      <div className="min-h-screen bg-[#F3F1E8] text-[#183D32]">
        <div className="mx-auto max-w-[1800px] px-6 py-5 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:pl-25 peer-hover/provider-nav:pl-65 lg:pr-8">
          <ProviderOverview />
        </div>
      </div>
    </ProviderAuthGuard>
  );
}
