
"use client";

import {
  ArrowLeft,
  Bike,
  CarFront,
  Loader2,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useState } from "react";
import axios from "axios";
import LoginModal from "@/components/auth/LoginModal";
import RegisterModal from "@/components/auth/RegisterModal";
import { useAuth } from "@/contexts/AuthContext";
import {
  contactListing,
  type ContactMethod,
} from "@/services/routes";
import type { AuthUser } from "@/services/auth";
import type { Route } from "@/types/route";

type ProviderPreviewProps = {
  route: Route;
  onBack: () => void;
};

export default function ProviderPreview({
  route,
  onBack,
}: ProviderPreviewProps) {
  const provider = route.provider;
  const { user, isLoading: authLoading, setAuthenticatedUser } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [pendingContact, setPendingContact] = useState<ContactMethod | null>(
    null,
  );
  const [contactLoading, setContactLoading] = useState<ContactMethod | null>(
    null,
  );
  const [contactError, setContactError] = useState("");

  async function performContact(method: ContactMethod) {
    try {
      setContactLoading(method);
      setContactError("");

      const { tel } = await contactListing(route.id, method);

      if (!/^\+216\d{8}$/.test(tel)) {
        setContactError("The provider's phone number is unavailable.");
        return;
      }

      const destination =
        method === "call"
          ? `tel:${tel}`
          : `https://wa.me/${tel.replace(/\D/g, "")}`;

      window.location.assign(destination);
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 401) {
          setPendingContact(method);
          setLoginOpen(true);
          return;
        }

        setContactError(
          error.response?.data?.message ||
            "Could not contact this provider. Please try again.",
        );
      } else {
        setContactError("Could not contact this provider. Please try again.");
      }
    } finally {
      setContactLoading(null);
    }
  }

  function handleContact(method: ContactMethod) {
    setContactError("");

    if (!user) {
      setPendingContact(method);
      setLoginOpen(true);
      return;
    }

    void performContact(method);
  }

  function handleAuthentication(user: AuthUser) {
    setAuthenticatedUser(user);
    setLoginOpen(false);
    setRegisterOpen(false);

    const method = pendingContact;
    setPendingContact(null);

    if (method) void performContact(method);
  }

  const vehicleType = provider.vehicleType?.toLowerCase() ?? "";

  const vehicleIcon =
    vehicleType.includes("bike") || vehicleType.includes("moto") ? (
      <Bike size={22} />
    ) : route.type === "delivery" ? (
      <Truck size={22} />
    ) : (
      <CarFront size={22} />
    );

  const vehicleName =
    provider.vehicle || provider.vehicleType || "Not specified";

  const vehicleCategory =
    provider.vehicleType?.toUpperCase() ||
    (route.type === "delivery" ? "DELIVERY" : "RIDE");

  return (
    <section className="provider-theme flex h-full min-h-0 flex-col overflow-hidden border border-border bg-background text-foreground">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-5">
        <button
          type="button"
          onClick={onBack}
          className="group flex h-full min-h-11 items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft
            size={14}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to route
        </button>

        <span className="text-[9px] font-bold uppercase tracking-widest text-muted">
          Provider profile
        </span>
      </header>

      {/* Two-column profile */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 sm:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] sm:gap-4 sm:p-4">
        {/* Identity */}
        <div className="relative flex min-h-28 min-w-0 items-center gap-4 overflow-hidden border border-border bg-surface p-2 sm:min-h-0 sm:flex-col sm:items-start sm:justify-center sm:p-3">
          <span className="absolute bottom-0 left-0 top-0 w-0.75 bg-accent" />

          {provider.photo ? (
            <img
              src={provider.photo}
              alt={provider.name}
              className="h-19 w-19 shrink-0 border border-border object-cover sm:h-24 sm:w-24"
            />
          ) : (
            <div className="flex h-19 w-19 shrink-0 items-center justify-center border border-border bg-surface-soft text-xl font-bold text-foreground sm:h-24 sm:w-24 sm:text-2xl">
              {provider.initials}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="wrap-break-words text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">
              {provider.name}
            </h2>

            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              {route.type === "ride" ? "Ride provider" : "Delivery provider"}
            </p>

            <div
              className={`mt-3 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider ${
                provider.verified ? "text-primary" : "text-muted"
              }`}
            >
              <ShieldCheck size={13} />
              {provider.verified ? "Verified provider" : "Not verified"}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="grid min-h-0 grid-rows-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 sm:gap-4">
          {/* Statistics */}
          <div className="grid min-h-0 grid-cols-2 gap-3">
            <div className="flex min-w-0 flex-col justify-between border border-border bg-surface p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-widest text-muted">
                  Rating
                </span>
                <Star size={15} className="shrink-0 fill-accent text-accent" />
              </div>

              <p className="text-xl font-bold leading-none text-foreground sm:text-2xl">
                {provider.rating}
                <span className="ml-1 text-[10px] font-medium text-muted">
                  / 5
                </span>
              </p>
            </div>

            <div className="flex min-w-0 flex-col justify-between border border-border bg-surface p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted">
                  Completed trips
                </span>
                <Package size={15} className="shrink-0 text-primary" />
              </div>

              <p className="text-xl font-bold leading-none text-foreground sm:text-2xl">
                {provider.trips}
              </p>
            </div>
          </div>

          {/* Vehicle */}
          <div className="flex min-h-0 flex-col justify-between border border-border bg-surface p-3 sm:p-4">
            <span className="text-[9px] font-bold uppercase tracking-widest text-muted">
              Vehicle
            </span>

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-surface-soft text-primary">
                {vehicleIcon}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground sm:text-base">
                  {vehicleName}
                </p>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-muted">
                  {vehicleCategory}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact action */}
      <footer className="shrink-0 px-3 pb-3 sm:px-4 sm:pb-4">
        {contactError && (
          <p role="alert" className="mb-2 text-xs text-danger">
            {contactError}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleContact("whatsapp")}
            disabled={authLoading || contactLoading !== null}
            className="flex h-12 items-center justify-center gap-2 bg-accent px-3 text-[10px] font-bold uppercase tracking-widest text-background transition-colors hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {contactLoading === "whatsapp" ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <MessageCircle size={15} />
            )}
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() => handleContact("call")}
            disabled={authLoading || contactLoading !== null}
            className="flex h-12 items-center justify-center gap-2 border border-border bg-surface px-3 text-[10px] font-bold uppercase tracking-widest text-foreground transition-colors hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            {contactLoading === "call" ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Phone size={15} />
            )}
            Call
          </button>
        </div>
      </footer>

      <LoginModal
        open={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          setPendingContact(null);
        }}
        onJoin={() => {
          setLoginOpen(false);
          setRegisterOpen(true);
        }}
        onLoginSuccess={handleAuthentication}
      />
      <RegisterModal
        open={registerOpen}
        onClose={() => {
          setRegisterOpen(false);
          setPendingContact(null);
        }}
        onRegisterSuccess={handleAuthentication}
      />
    </section>
  );
}
