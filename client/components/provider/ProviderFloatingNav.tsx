"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  UserRound,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";
import { logout } from "@/services/auth";

const navigation = [
  {
    label: "Overview",
    href: "/provider",
    icon: LayoutDashboard,
  },
  {
    label: "Routes",
    href: "/provider/routes",
    icon: Map,
  },
  {
    label: "Notifications",
    href: "/provider/notifications",
    icon: Bell,
  },
  {
    label: "Profile",
    href: "/provider/profile",
    icon: UserRound,
  },
  {
    label: "Settings",
    href: "/provider/settings",
    icon: Settings,
  },
];

export default function ProviderFloatingNav() {
  const pathname = usePathname();
  const router = useRouter();

  function isActive(href: string) {
    if (href === "/provider") {
      return pathname === "/provider";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const mobileItemClass = (active: boolean) =>
    `relative flex h-12 min-w-0 flex-col flex-1 items-center justify-center gap-1 transition-colors ${
      active ? "text-[#F1F1E6]" : "text-[#AFC1B3] hover:text-white"
    }`;

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="peer/provider-nav group/sidebar fixed bottom-5 left-5 top-5 z-50 hidden md:block">
        <nav className="flex h-full w-17 flex-col overflow-hidden border border-[#35634F] bg-[#183D32] py-4 shadow-[0_14px_35px_rgba(18,47,37,0.24)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sidebar:w-57.5">
          {/* WAYPOINT brand */}
          <Link
            href="/"
            className="flex h-14 shrink-0 items-center gap-3 border-b px-4.25"
          >
            <span className="relative flex size-8 shrink-0 items-center justify-center border border-[#77917C]/60 text-sm font-bold tracking-tight text-[#F1EFE4]">
              W
              <span className="absolute -right-1 -top-1 size-2.5 bg-[#C58A36]" />
            </span>

            <span className="whitespace-nowrap text-sm font-semibold tracking-[0.16em] text-[#F1EFE4] opacity-0 transition-opacity delay-75 duration-200 group-hover/sidebar:opacity-100">
              WAYPOINT
            </span>
          </Link>

          {/* Main navigation */}
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-2 pt-12 pb-5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={item.label}
                  className={`relative flex h-11 shrink-0 items-center gap-4 overflow-hidden px-3.5 transition-colors duration-200 ${
                    active
                      ? "bg-[#E8E9DC] text-[#183D32]"
                      : "text-[#C5D0C4] hover:bg-[#285343] hover:text-white"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />

                  <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity delay-75 duration-200 group-hover/sidebar:opacity-100">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Logout */}
          <div className="shrink-0 border-t border-[#35634F] px-2 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="flex h-11 w-full shrink-0 items-center gap-4 overflow-hidden px-3.5 text-[#E5A39A] transition-colors hover:bg-[#7D302B] hover:text-white"
            >
              <LogOut size={19} className="shrink-0" />

              <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity delay-75 duration-200 group-hover/sidebar:opacity-100">
                Logout
              </span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Provider navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#35634F] bg-[#183D32] pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_25px_rgba(18,47,37,0.16)] md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center gap-1 px-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={mobileItemClass(active)}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-7 bg-[#C58A36]" />
                )}

                <Icon size={20} strokeWidth={active ? 2.3 : 1.8} />

                <span
                  className={`text-[9px] ${
                    active ? "font-semibold text-[#F1F1E6]" : "text-[#AFC1B3]"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
