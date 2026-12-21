"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Globe,
  LockKeyhole,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Monitor,
  Smartphone,
  KeyRound,
  Languages,
  Settings2,
} from "lucide-react";

import { changePassword, logout, logoutAll } from "@/services/auth";

type SettingsTab =
  | "account"
  | "security"
  | "notifications"
  | "language"
  | "workspace";

const tabs = [
  {
    id: "account" as const,
    label: "Account",
    description: "Personal information",
    icon: UserRound,
  },
  {
    id: "security" as const,
    label: "Security",
    description: "Password and sessions",
    icon: LockKeyhole,
  },
  {
    id: "notifications" as const,
    label: "Notifications",
    description: "Booking and delivery alerts",
    icon: Bell,
  },
  {
    id: "language" as const,
    label: "Language",
    description: "Language and region",
    icon: Globe,
  },
  {
    id: "workspace" as const,
    label: "Workspace",
    description: "Provider preferences",
    icon: SlidersHorizontal,
  },
];

export default function ProviderSettings() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<SettingsTab>("account");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutAllLoading, setLogoutAllLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const inputClass =
    "h-11 w-full border border-[#D9DDCF] bg-white px-3 text-sm text-[#183D32] outline-none transition-colors placeholder:text-[#A0A697] focus:border-[#315D49]";

  const labelClass =
    "mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#687565]";

  const openTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    setPasswordMessage("");
    setPasswordError("");
    setActionError("");
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const message = await changePassword(currentPassword, newPassword);

      setPasswordMessage(message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setPasswordError(
        error?.response?.data?.message || "Could not update your password.",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      setActionError("");

      await logout();
      router.replace("/login");
    } catch (error: any) {
      setActionError(error?.response?.data?.message || "Could not sign out.");
      setLogoutLoading(false);
    }
  };

  const handleLogoutAll = async () => {
    try {
      setLogoutAllLoading(true);
      setActionError("");

      await logoutAll();
      router.replace("/login");
    } catch (error: any) {
      setActionError(
        error?.response?.data?.message || "Could not sign out all devices.",
      );
      setLogoutAllLoading(false);
    }
  };

  const PasswordField = ({
    label,
    value,
    onChange,
    visible,
    onToggle,
    placeholder,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    onToggle: () => void;
    placeholder: string;
  }) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#8A927F] hover:text-[#183D32]"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );

  const ComingSoon = ({
    icon: Icon,
    title,
    description,
  }: {
    icon: typeof Bell;
    title: string;
    description: string;
  }) => (
    <div className="flex min-h-55 flex-col items-center justify-center px-5 py-8 text-center">
      <div className="flex size-14 items-center justify-center bg-[#E8E9DC]">
        <Icon size={23} className="text-[#315D49]" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#183D32]">{title}</h3>
      <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#7C8578]">
        {description}
      </p>
      <span className="mt-4 border border-[#D9DDCF] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8A927F]">
        Not connected yet
      </span>
    </div>
  );

  return (
    <section className="flex h-[calc(100dvh-40px)] min-h-0 flex-col overflow-hidden border border-[#315D49] bg-[#F1F1E6] shadow-[0_12px_40px_rgba(24,61,50,0.10)]">
      <header className="shrink-0 bg-[#183D32] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <p className="mb-1 text-[9px] font-semibold tracking-[0.24em] text-[#C58A36] sm:text-[10px]">
          WORKSPACE CONFIGURATION
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F1E6] md:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-[11px] text-[#C5D0C4] sm:text-xs md:text-sm">
          Manage your account, preferences and security.
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 sm:gap-4 sm:p-4 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-5 lg:p-6">
        {/* Desktop navigation */}
        <nav className="hidden min-h-0 flex-col border border-[#D9DDCF] bg-white/50 lg:flex">
          <div className="border-b border-[#D9DDCF] px-4 py-4">
            <p className="text-[9px] font-semibold tracking-[0.18em] text-[#8A927F]">
              SETTINGS MENU
            </p>
            <p className="mt-1 text-xs font-semibold text-[#183D32]">
              Your preferences
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-1 p-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => openTab(tab.id)}
                  className={`flex items-center gap-3 border px-3 py-3 text-left transition-colors ${
                    active
                      ? "border-[#315D49] bg-[#183D32] text-[#F1F1E6]"
                      : "border-transparent text-[#315D49] hover:border-[#D9DDCF] hover:bg-[#E8E9DC]"
                  }`}
                >
                  <Icon size={17} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">
                      {tab.label}
                    </span>
                    <span
                      className={`mt-1 block text-[9px] ${
                        active ? "text-[#C5D0C4]" : "text-[#8A927F]"
                      }`}
                    >
                      {tab.description}
                    </span>
                  </span>
                  {active && <ChevronRight size={15} />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#D9DDCF] p-3">
            <div className="flex items-center gap-2 text-[10px] text-[#8A927F]">
              <ShieldCheck size={14} className="text-[#315D49]" />
              Secure provider account
            </div>
          </div>
        </nav>

        {/* Mobile and tablet horizontal tabs */}
        <nav className="flex shrink-0 gap-2 overflow-x-auto pb-1 lg:hidden">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openTab(tab.id)}
                className={`flex min-h-10 shrink-0 items-center gap-2 border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#315D49] bg-[#183D32] text-[#F1F1E6]"
                    : "border-[#D9DDCF] bg-white/60 text-[#315D49]"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active settings panel */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-[#D9DDCF] bg-white/50">
          <div className="shrink-0 border-b border-[#D9DDCF] px-4 py-3 sm:px-5 sm:py-4">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#C58A36]">
              WAYPOINT PROVIDER
            </p>
            <h2 className="mt-1 text-base font-semibold text-[#183D32] sm:text-lg">
              {tabs.find((tab) => tab.id === activeTab)?.label}
            </h2>
            <p className="mt-1 text-[10px] text-[#8A927F] sm:text-xs">
              {tabs.find((tab) => tab.id === activeTab)?.description}
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 md:p-6">
            {activeTab === "account" && (
              <div className="max-w-2xl">
                <div className="flex items-start gap-3 border border-[#D9DDCF] bg-white/60 p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center bg-[#E8E9DC]">
                    <UserRound size={19} className="text-[#315D49]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#183D32]">
                      Personal information
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#7C8578]">
                      Update your name, contact information, profile picture and
                      provider details.
                    </p>
                    <button
                      type="button"
                      onClick={() => router.push("/provider/profile")}
                      className="mt-4 inline-flex items-center gap-2 bg-[#183D32] px-4 py-2.5 text-xs font-semibold text-[#F1F1E6] transition-colors hover:bg-[#315D49]"
                    >
                      Open profile
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 border border-[#D9DDCF] bg-white/60 p-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={17} className="text-[#315D49]" />
                    <h3 className="text-xs font-semibold text-[#183D32]">
                      Account information
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#7C8578]">
                    Your account details are managed through your provider
                    profile. Changes made there will be reflected across your
                    workspace.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="max-w-2xl space-y-5">
                <div className="flex items-start gap-3 border border-[#D9DDCF] bg-white/60 p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center bg-[#E8E9DC]">
                    <KeyRound size={18} className="text-[#315D49]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#183D32]">
                      Change password
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#7C8578]">
                      Use a strong password that you do not use on other
                      websites.
                    </p>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <PasswordField
                    label="Current password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    visible={showCurrentPassword}
                    onToggle={() =>
                      setShowCurrentPassword((previous) => !previous)
                    }
                    placeholder="Enter your current password"
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <PasswordField
                      label="New password"
                      value={newPassword}
                      onChange={setNewPassword}
                      visible={showNewPassword}
                      onToggle={() =>
                        setShowNewPassword((previous) => !previous)
                      }
                      placeholder="At least 8 characters"
                    />

                    <PasswordField
                      label="Confirm new password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      visible={showConfirmPassword}
                      onToggle={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      placeholder="Repeat new password"
                    />
                  </div>

                  <p className="text-[10px] text-[#8A927F]">
                    Changing your password signs out all other devices. This
                    device stays signed in.
                  </p>

                  {passwordError && (
                    <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      <AlertCircle size={15} className="mt-0.5 shrink-0" />
                      {passwordError}
                    </div>
                  )}

                  {passwordMessage && (
                    <div className="flex items-start gap-2 border border-[#B9D4C1] bg-[#EDF5ED] p-3 text-xs text-[#315D49]">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                      {passwordMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#183D32] px-5 py-3 text-xs font-semibold text-[#F1F1E6] transition-colors hover:bg-[#315D49] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {passwordLoading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Updating password...
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={15} />
                        Update password
                      </>
                    )}
                  </button>
                </form>

                <div className="border-t border-[#D9DDCF] pt-5">
                  <h3 className="text-xs font-semibold text-[#183D32]">
                    Active session
                  </h3>
                  <div className="mt-3 flex items-center gap-3 border border-[#D9DDCF] bg-white/60 p-3">
                    <div className="flex size-9 items-center justify-center bg-[#E8E9DC]">
                      <Monitor size={17} className="text-[#315D49]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#183D32]">
                        This device
                      </p>
                      <p className="mt-1 text-[10px] text-[#8A927F]">
                        Your current session remains active.
                      </p>
                    </div>
                    <span className="size-2 rounded-full bg-[#4D9568]" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <ComingSoon
                icon={Bell}
                title="Notification preferences"
                description="Booking updates, delivery requests and provider alerts will be configurable here once notification preferences are connected to your account."
              />
            )}

            {activeTab === "language" && (
              <ComingSoon
                icon={Languages}
                title="Language and region"
                description="Language selection and regional preferences will be available here when account-level preference storage is implemented."
              />
            )}

            {activeTab === "workspace" && (
              <ComingSoon
                icon={Settings2}
                title="Workspace preferences"
                description="Provider dashboard preferences and workspace customization will be configurable here in a future update."
              />
            )}
          </div>

          {/* Account actions */}
          <div className="shrink-0 border-t border-[#D9DDCF] bg-white/40 p-3 sm:p-4">
            {actionError && (
              <p className="mb-3 flex items-center gap-2 text-xs text-red-700">
                <AlertCircle size={14} />
                {actionError}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.15em] text-[#8A927F]">
                  ACCOUNT ACTIONS
                </p>
                <p className="mt-1 text-[10px] text-[#8A927F]">
                  WAYPOINT Provider Workspace
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleLogoutAll}
                  disabled={logoutAllLoading || logoutLoading}
                  className="flex min-h-10 items-center justify-center gap-2 border border-[#D9DDCF] px-3 py-2 text-[10px] font-semibold text-[#315D49] transition-colors hover:bg-[#E8E9DC] disabled:opacity-50"
                >
                  {logoutAllLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Smartphone size={14} />
                  )}
                  Sign out all devices
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading || logoutAllLoading}
                  className="flex min-h-10 items-center justify-center gap-2 border border-red-200 px-3 py-2 text-[10px] font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  {logoutLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <LogOut size={14} />
                  )}
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </section>
  );
}
