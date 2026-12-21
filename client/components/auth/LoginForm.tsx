"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { AxiosError } from "axios";
import { login, type AuthUser } from "@/services/auth";
import LoginMascot from "@/components/auth/LoginMascot";

type LoginFormProps = {
  onUsernameFocusChange: (focused: boolean) => void;
  onPasswordFocusChange: (focused: boolean) => void;
  onPasswordVisibilityChange: (visible: boolean) => void;
  onJoin?: () => void;
  onLoginSuccess?: (user: AuthUser) => void;
  mascotWatching?: boolean;
  mascotPasswordFocused?: boolean;
  mascotPasswordVisible?: boolean;
};

export default function LoginForm({
  onUsernameFocusChange,
  onPasswordFocusChange,
  onPasswordVisibilityChange,
  onJoin,
  onLoginSuccess,
  mascotWatching = false,
  mascotPasswordFocused = false,
  mascotPasswordVisible = false,
}: LoginFormProps) {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) return;

    setMessage("");
    setIsLoading(true);

    try {
      const user = await login(emailOrUsername, password);

      setMessage("Login successful.");

      onLoginSuccess?.(user);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;

      setMessage(
        axiosError.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => {
    const nextValue = !showPassword;
    setShowPassword(nextValue);
    onPasswordVisibilityChange(nextValue);
  };

  const fieldClass =
    "h-13 w-full bg-transparent px-4 text-sm text-[#183D30] outline-none placeholder:text-[#89938B]";

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative mb-7">
        {/* Mascot in the empty space left of the heading */}
        <div className="absolute left-2 top-1/2 z-10 size-20 -translate-y-1/2 sm:size-24 sm:-mx-3  md:-mx-6 md:left-2 md:size-28 lg:hidden">
          <LoginMascot
            watching={mascotWatching}
            passwordFocused={mascotPasswordFocused}
            passwordVisible={mascotPasswordVisible}
          />
        </div>

        <div className="mb-2 text-[10px] text-center font-semibold uppercase tracking-[0.25em] text-[#A77A24]">
          Your journey continues
        </div>

        <h2 className="text-3xl text-center font-semibold tracking-[-0.04em] text-[#183D30] sm:text-4xl">
          Welcome back.
        </h2>

        <p className="mt-2 text-sm text-center text-[#718078]">
          Sign in to pick up where you left off.
        </p>
      </div>

      <div className="space-y-4">
        {/* Email / username */}
        <div>
          <label
            htmlFor="login-identity"
            className="mb-2 block text-xs font-semibold text-[#183D30]"
          >
            Email or username
          </label>
          <div className="flex h-13 items-center border border-[#183D30]/15 bg-white/50 transition-colors duration-200 focus-within:border-[#183D30]/60 focus-within:bg-white">
            <span className="flex h-full w-12 shrink-0 items-center justify-center text-[#718078]">
              <Mail size={17} strokeWidth={1.6} />
            </span>
            <input
              id="login-identity"
              name="identity"
              type="text"
              autoComplete="username"
              required
              value={emailOrUsername}
              onChange={(event) => setEmailOrUsername(event.target.value)}
              onFocus={() => onUsernameFocusChange(true)}
              onBlur={() => onUsernameFocusChange(false)}
              placeholder="Enter your email or username"
              className={fieldClass}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-xs font-semibold text-[#183D30]"
          >
            Password
          </label>
          <div className="flex h-13 items-center border border-[#183D30]/15 bg-white/50 transition-colors duration-200 focus-within:border-[#183D30]/60 focus-within:bg-white">
            <span className="flex h-full w-12 shrink-0 items-center justify-center text-[#718078]">
              <LockKeyhole size={17} strokeWidth={1.6} />
            </span>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onFocus={() => onPasswordFocusChange(true)}
              onBlur={() => onPasswordFocusChange(false)}
              placeholder="Enter your password"
              className={fieldClass}
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={togglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="flex h-full w-12 shrink-0 items-center justify-center text-[#718078] transition-colors hover:text-[#183D30]"
            >
              {showPassword ? (
                <EyeOff size={18} strokeWidth={1.6} />
              ) : (
                <Eye size={18} strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Remember me / forgot password */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#5D7063]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="size-4 accent-[#183D30]"
          />
          Remember me
        </label>
        <button
          type="button"
          onClick={() => setMessage("Password recovery will be added next.")}
          className="text-xs font-medium text-[#183D30] underline decoration-[#183D30]/30 underline-offset-4 transition-colors hover:text-[#A77A24]"
        >
          Forgot password?
        </button>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-4 text-center text-xs ${
            message === "Login successful."
              ? "text-[#183D30]"
              : "text-[#9A742C]"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="mt-6 flex h-13 w-full items-center justify-center bg-[#183D30] text-sm font-semibold text-[#F1EFE4] shadow-[0_5px_15px_rgba(24,61,48,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#204D3D] hover:shadow-[0_8px_20px_rgba(24,61,48,0.18)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Signing in..." : "Log in"}
        {!isLoading && <span className="ml-2 text-[#D9A441]">→</span>}
      </button>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-[#183D30]/10" />
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#89938B]">
          or
        </span>
        <span className="h-px flex-1 bg-[#183D30]/10" />
      </div>

      <div className="text-center text-xs text-[#718078]">
        New to WAYPOINT?{" "}
        <button
          type="button"
          onClick={onJoin}
          className="font-semibold text-[#183D30] underline decoration-[#D9A441] decoration-2 underline-offset-4 transition-colors hover:text-[#A77A24]"
        >
          Create an account
        </button>
      </div>
    </form>
  );
}
