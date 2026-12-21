"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
} from "lucide-react";

import RegisterModal from "@/components/auth/RegisterModal";
import LoginModal from "@/components/auth/LoginModal";
import { useAuth } from "@/contexts/AuthContext";

const links = [
  { label: "Discover", href: "/discover" },
  { label: "How it works", href: "/#how-it-works" },
];

const delay = (seconds: number) =>
  ({ "--delay": `${seconds}s` }) as CSSProperties;

export default function CustomerNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, isLoading, signOut, setAuthenticatedUser } = useAuth();

  const [registerOpen, setRegisterOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const dashboardHref = user?.role === "provider" ? "/provider" : "/discover";

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);

    try {
      await signOut();
    } finally {
      router.replace("/");
    }
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-(--navbar-height) border-b border-border bg-background">
        <nav className="mx-auto flex h-full max-w-(--content-max-width) items-center justify-between px-(--page-padding)">
          {/* Logo */}
          <div className="nav-in" style={delay(0)}>
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-forest transition-opacity duration-200 hover:opacity-75 active:scale-[0.97]"
            >
              WAYPOINT<span className="text-accent">.</span>
            </Link>
          </div>

          {/* Navigation */}
          <div className="hidden items-center gap-8 md:flex">
            {links.map((link, index) => {
              const active =
                link.href === "/discover" && pathname === "/discover";

              return (
                <div
                  key={link.href}
                  className="nav-in"
                  style={delay(0.05 + index * 0.06)}
                >
                  <Link
                    href={link.href}
                    className="group relative py-2 text-sm font-medium text-muted transition-colors duration-200 hover:text-foreground active:opacity-70"
                  >
                    {link.label}
                    <span
                      className={`absolute bottom-0 left-0 h-0.5 w-full origin-left bg-primary transition-transform duration-300 ease-out ${
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Account actions */}
          <div className="nav-in flex items-center gap-4" style={delay(0.2)}>
            {isLoading ? null : user ? (
              <div className="relative" ref={profileRef}>
                {/* Profile trigger */}
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-expanded={profileOpen}
                  aria-label="Open account menu"
                  className="flex items-center gap-2 transition-opacity hover:opacity-80"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B9D1C0] bg-[#EAF2E9] text-[#174C3C]">
                    <UserRound size={18} />
                  </span>
                </button>

                {/* Dropdown */}
                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+14px)] z-50 w-64 overflow-hidden border border-[#315D49] bg-[#174C3C] shadow-xl">
                    {/* Header */}
                    <div className="border-b border-white/15 px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                          <UserRound size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            My Account
                          </p>
                          <p className="text-xs capitalize text-[#C5D8CB]">
                            {user.role} account
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-[#C5D8CB]">
                        Manage your WAYPOINT account
                      </p>
                    </div>

                    {/* Menu options */}
                    <div className="space-y-1 p-2">
                      <Link
                        href={dashboardHref}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 hover:text-[#F2BD59]"
                      >
                        <LayoutDashboard size={17} />
                        Dashboard
                      </Link>

                      <button
                        type="button"
                        disabled
                        title="Notifications coming soon"
                        className="flex w-full cursor-not-allowed items-center gap-3 px-3 py-2.5 text-left text-sm text-white/60"
                      >
                        <Bell size={17} />
                        Notifications
                        <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-[#E9B95C]">
                          Soon
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled
                        title="Settings coming soon"
                        className="flex w-full cursor-not-allowed items-center gap-3 px-3 py-2.5 text-left text-sm text-white/60"
                      >
                        <Settings size={17} />
                        Settings
                        <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-[#E9B95C]">
                          Soon
                        </span>
                      </button>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-white/15 p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#F0B4A8] transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <LogOut size={17} />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="rounded-sm text-sm font-medium text-foreground transition-[color,transform,opacity] duration-150 hover:text-primary active:scale-[0.96] active:opacity-70"
                >
                  Log in
                </button>

                <button
                  type="button"
                  onClick={() => setRegisterOpen(true)}
                  className="bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-[background-color,transform,filter,box-shadow] duration-150 ease-out hover:bg-primary-hover hover:shadow-md active:scale-[0.96] active:brightness-90 active:shadow-none"
                >
                  Join
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <RegisterModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegisterSuccess={(user) => {
          setAuthenticatedUser(user);
        }}
      />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onJoin={() => {
          setLoginOpen(false);
          setRegisterOpen(true);
        }}
        onLoginSuccess={(user) => {
          setAuthenticatedUser(user);
          setLoginOpen(false);

          router.replace(user.role === "provider" ? "/provider" : "/discover");
        }}
      />
    </>
  );
}
