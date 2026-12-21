"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { register, type AuthUser } from "@/services/auth";

type AccountType = "customer" | "provider";
type ProviderType = "driver" | "courier" | "company";
type VehicleType = "Car" | "Bike" | "Van";

type FormData = {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  dateOfBirth: string;
  tel: string;
  password: string;
  providerType: ProviderType | "";
  vehicleType: VehicleType | "";
};

type RegisterFormProps = {
  accountType: AccountType;
  onAccountTypeChange: (type: AccountType) => void;
  onSuccess?: (user: AuthUser) => void;
};

const initialForm: FormData = {
  firstName: "",
  lastName: "",
  userName: "",
  email: "",
  dateOfBirth: "",
  tel: "",
  password: "",
  providerType: "",
  vehicleType: "",
};

const customerFieldClass =
  "h-11 w-full border border-[#D8D5C9] bg-white/75 px-3.5 text-[13px] text-[#26392E] outline-none transition-all duration-200 placeholder:text-[#A5A79E] hover:border-[#A5B1A5] focus:border-[#183D30] focus:bg-white focus:shadow-[0_0_0_3px_rgba(24,61,48,0.07)]";

const customerPrimaryButtonClass =
  "group relative flex h-12 w-full items-center justify-center gap-3 overflow-hidden bg-[#183D30] px-5 text-[13px] font-semibold text-[#F1EFE4] shadow-[0_5px_14px_rgba(24,61,48,0.13)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#245440] hover:shadow-[0_9px_22px_rgba(24,61,48,0.22)] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

export default function RegisterForm({
  accountType,
  onAccountTypeChange,
  onSuccess,
}: RegisterFormProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isProvider = accountType === "provider";

  const fieldClass = isProvider
    ? "h-11 w-full border border-white/20 bg-[#102B22]/65 px-3.5 text-[13px] text-[#F1EFE4] outline-none transition-all duration-200 placeholder:text-[#A9B9AE] hover:border-white/40 focus:border-[#D9A441] focus:bg-[#102B22] focus:shadow-[0_0_0_3px_rgba(217,164,65,0.13)]"
    : customerFieldClass;

  const primaryButtonClass = isProvider
    ? "group relative flex h-12 w-full items-center justify-center gap-3 overflow-hidden bg-[#F1EFE4] px-5 text-[13px] font-semibold text-[#183D30] shadow-[0_5px_14px_rgba(0,0,0,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_9px_22px_rgba(0,0,0,0.24)] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    : customerPrimaryButtonClass;

  const formHeadingClass = isProvider ? "text-[#F1EFE4]" : "text-[#183D30]";

  const formMutedClass = isProvider ? "text-[#B9C9BE]" : "text-[#68756B]";

  const formLabelClass = isProvider
    ? "mb-1.5 block text-[11px] font-semibold tracking-wide text-[#D5E0D8]"
    : "mb-1.5 block text-[11px] font-semibold tracking-wide text-[#526458]";

  const updateField = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "providerType" && value === "company"
        ? { vehicleType: "" }
        : {}),
    }));

    if (errorMessage) setErrorMessage("");
  };

  const switchAccount = () => {
    onAccountTypeChange(isProvider ? "customer" : "provider");

    setStep(1);
    setShowPassword(false);
    setErrorMessage("");
  };

  const handleStepOne = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setStep(2);
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        userName: form.userName.trim(),
        email: form.email.trim().toLowerCase(),
        dateOfBirth: form.dateOfBirth,
        tel: form.tel.trim(),
        password: form.password,
        wantsToBeProvider: isProvider,

        ...(isProvider && form.providerType
          ? { providerType: form.providerType }
          : {}),

        ...(isProvider && form.providerType !== "company" && form.vehicleType
          ? { vehicleType: form.vehicleType }
          : {}),
      };

      const user = await register(payload);

      // Registration also creates the authenticated session
      // on the backend and sets the HTTP-only auth cookies.
      onSuccess?.(user);
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            "Registration failed. Please try again.",
        );
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const input = (
    name: keyof FormData,
    label: string,
    placeholder: string,
    type = "text",
    autoComplete?: string,
  ) => (
    <div>
      <label htmlFor={name} className={formLabelClass}>
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={form[name]}
        onChange={updateField}
        required
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={fieldClass}
      />
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${accountType}-${step}-form`}
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        transition={{ duration: 0.25 }}
        className="mx-auto flex h-full min-h-0 w-full max-w-135 flex-col justify-center"
      >
        {/* Compact form heading */}

        <div className="mb-5">
          <div className="mb-3 flex items-center justify-between pl-10 md:pl-0">
            <p
              className={`text-[9px] font-bold uppercase tracking-[0.18em] ${
                isProvider ? "text-[#D9A441]" : "text-[#9A8A65]"
              }`}
            >
              {isProvider ? "PROVIDER REGISTRATION" : "CUSTOMER REGISTRATION"}
            </p>

            <span
              className={`text-[11px] font-semibold tabular-nums ${formMutedClass}`}
            >
              0{step}
              <span className={isProvider ? "text-white/35" : "text-[#B6B5A9]"}>
                {" "}
                / 02
              </span>
            </span>
          </div>

          <div className="mb-4 flex gap-1">
            <motion.div
              className={`h-0.5 flex-1 ${
                isProvider ? "bg-[#F1EFE4]" : "bg-[#183D30]"
              }`}
              animate={{ opacity: step === 1 ? 1 : 0.35 }}
            />

            <motion.div
              className={`h-0.5 flex-1 ${
                isProvider ? "bg-[#F1EFE4]" : "bg-[#183D30]"
              }`}
              animate={{ opacity: step === 2 ? 1 : 0.2 }}
            />
          </div>

          <h3
            className={`text-[28px] font-semibold leading-tight tracking-[-0.045em] sm:text-[32px] ${formHeadingClass}`}
          >
            {step === 1 ? "Let's get to know you." : "Secure your account."}
          </h3>

          <p className={`mt-2 text-[13px] leading-5 ${formMutedClass}`}>
            {step === 1
              ? "Start with your basic information."
              : "A few more details and you're ready to go."}
          </p>
        </div>

        {/* Google button */}

        {step === 1 && (
          <>
            <button
              type="button"
              disabled
              className={`flex w-full items-center justify-center gap-3 border px-5 py-3 text-sm font-semibold opacity-75 ${
                isProvider
                  ? "border-white/20 bg-[#102B22] text-[#F1EFE4]"
                  : "border-[#D7D5CA] bg-white text-[#26392E]"
              }`}
            >
              <span className="text-lg font-bold">G</span>
              Continue with Google
              <span className="text-[9px] font-semibold tracking-wider text-[#92978E]">
                SOON
              </span>
            </button>

            <div className="my-4 flex items-center gap-4">
              <span
                className={`h-px flex-1 ${
                  isProvider ? "bg-white/20" : "bg-[#D8D5C9]"
                }`}
              />

              <span
                className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                  isProvider ? "text-[#B9C9BE]" : "text-[#92978E]"
                }`}
              >
                Or with email
              </span>

              <span
                className={`h-px flex-1 ${
                  isProvider ? "bg-white/20" : "bg-[#D8D5C9]"
                }`}
              />
            </div>
          </>
        )}

        {/* STEP ONE */}

        {step === 1 && (
          <form onSubmit={handleStepOne} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {input(
                "firstName",
                "First name",
                "Your first name",
                "text",
                "given-name",
              )}

              {input(
                "lastName",
                "Last name",
                "Your last name",
                "text",
                "family-name",
              )}
            </div>

            {input(
              "userName",
              "Username",
              "Choose a username",
              "text",
              "username",
            )}

            <button type="submit" className={primaryButtonClass}>
              Continue
              <ArrowRight
                size={17}
                className={`transition-transform group-hover:translate-x-1 ${
                  isProvider ? "text-[#B08028]" : "text-[#D9A441]"
                }`}
              />
            </button>
          </form>
        )}

        {/* STEP TWO */}

        {step === 2 && (
          <form onSubmit={handleRegister} className="space-y-3">
            {errorMessage && (
              <p
                role="alert"
                className="border border-red-400/30 bg-red-500/10 px-3 py-2 text-[12px] leading-5 text-red-500"
              >
                {errorMessage}
              </p>
            )}

            {input(
              "email",
              "Email address",
              "you@example.com",
              "email",
              "email",
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {input("dateOfBirth", "Date of birth", "", "date", "bday")}

              {input("tel", "Phone number", "+216 XX XXX XXX", "tel", "tel")}
            </div>

            {isProvider && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="providerType" className={formLabelClass}>
                    I provide
                  </label>

                  <select
                    id="providerType"
                    name="providerType"
                    value={form.providerType}
                    onChange={updateField}
                    required
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      Select your service
                    </option>

                    <option value="driver">Ride services</option>
                    <option value="courier">Delivery services</option>
                    <option value="company">Company</option>
                  </select>
                </div>

                {form.providerType !== "company" && (
                  <div>
                    <label htmlFor="vehicleType" className={formLabelClass}>
                      Vehicle type
                    </label>

                    <select
                      id="vehicleType"
                      name="vehicleType"
                      value={form.vehicleType}
                      onChange={updateField}
                      required
                      className={fieldClass}
                    >
                      <option value="" disabled>
                        Select your vehicle
                      </option>

                      <option value="Car">Car</option>
                      <option value="Bike">Bike</option>
                      <option value="Van">Van</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            <div>
              <label htmlFor="password" className={formLabelClass}>
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={updateField}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className={`${fieldClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${
                    isProvider
                      ? "text-[#A9B9AE] hover:text-[#D9A441]"
                      : "text-[#718075] hover:text-[#183D30]"
                  }`}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setStep(1);
                }}
                disabled={isSubmitting}
                className={`flex h-12 items-center justify-center gap-2 border px-5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isProvider
                    ? "border-white/25 text-[#F1EFE4] hover:bg-white/10 hover:shadow-[0_5px_14px_rgba(0,0,0,0.12)]"
                    : "border-[#C9C9BC] text-[#43564A] hover:bg-white hover:shadow-[0_5px_14px_rgba(24,61,48,0.08)]"
                }`}
              >
                <ArrowLeft size={16} />
                Back
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className={primaryButtonClass}
              >
                {isSubmitting ? "Creating account..." : "Create account"}

                {!isSubmitting && (
                  <ArrowRight
                    size={17}
                    className={`transition-transform group-hover:translate-x-1 ${
                      isProvider ? "text-[#B08028]" : "text-[#D9A441]"
                    }`}
                  />
                )}
              </button>
            </div>
          </form>
        )}

        {/* Account type switch and terms */}

        <div
          className={`mt-5 border-t pt-4 ${
            isProvider ? "border-white/20" : "border-[#D8D5C9]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={`text-xs ${formMutedClass}`}>
              {isProvider
                ? "Looking for a ride instead?"
                : "Offering rides or deliveries?"}
            </p>

            <button
              type="button"
              onClick={switchAccount}
              className={`group inline-flex items-center gap-2 text-xs font-bold transition-colors hover:text-[#D9A441] ${
                isProvider ? "text-[#F1EFE4]" : "text-[#183D30]"
              }`}
            >
              {isProvider ? "Join as customer" : "Join as provider"}

              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
          </div>

          <p
            className={`mt-3 text-[9px] leading-4 ${
              isProvider ? "text-[#9FB2A5]" : "text-[#92978E]"
            }`}
          >
            By continuing, you agree to WAYPOINT's Terms of Service and Privacy
            Policy.
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
