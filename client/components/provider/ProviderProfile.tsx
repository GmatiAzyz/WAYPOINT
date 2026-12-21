"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  MapPin,
  Pencil,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  Building2,
  Car,
  Star,
  Route,
  X,
  Save,
  Loader2,
  ImagePlus,
  Trash2,
  AlertCircle,
  User,
  Info,
} from "lucide-react";
import { api } from "@/lib/axios-config";

type ProviderProfileData = {
  _id: string;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  tel: string;
  city: string;
  providerType: string;
  vehicleType?: string;
  vehicle?: string;
  profilePicture: string;
  description: string;
  businessName: string;
  verificationStatus: string;
  rating: number;
  totalReviews: number;
  completedTrips: number;
  createdAt: string;
};

type ProfileForm = {
  firstName: string;
  lastName: string;
  tel: string;
  city: string;
  description: string;
  businessName: string;
  vehicle: string;
  profilePicture: string;
};

type Tab = "personal" | "vehicle" | "business" | "about";

type TabItem = {
  id: Tab;
  label: string;
  icon: React.ElementType;
};

const emptyForm: ProfileForm = {
  firstName: "",
  lastName: "",
  tel: "",
  city: "",
  description: "",
  businessName: "",
  vehicle: "",
  profilePicture: "",
};

const tabs: TabItem[] = [
  { id: "personal", label: "Personal", icon: User },
  { id: "vehicle", label: "Vehicle", icon: Car },
  { id: "business", label: "Business", icon: Building2 },
  { id: "about", label: "About", icon: Info },
];

export default function ProviderProfile() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProviderProfileData | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [originalForm, setOriginalForm] = useState<ProfileForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [activeTab, setActiveTab] = useState<Tab>("personal");
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/providers/profile");
      const user: ProviderProfileData = response.data.user;

      const values: ProfileForm = {
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        tel: user.tel || "",
        city: user.city || "",
        description: user.description || "",
        businessName: user.businessName || "",
        vehicle: user.vehicle || "",
        profilePicture: user.profilePicture || "",
      };

      setProfile(user);
      setForm(values);
      setOriginalForm(values);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not load your provider profile.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const startEditing = () => {
    setSuccess("");
    setError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setForm(originalForm);
    setPhotoPreview("");
    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handlePhotoChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    event.target.value = "";

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your image must be smaller than 5 MB.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError(
        "Image upload is not configured. Check your Cloudinary environment variables.",
      );
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const preview = URL.createObjectURL(file);
      setPhotoPreview(preview);

      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", uploadPreset);
      data.append("folder", "waypoint/provider-profiles");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: data,
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || "Could not upload your image.",
        );
      }

      setForm((current) => ({
        ...current,
        profilePicture: result.secure_url,
      }));

      setSuccess("Photo uploaded. Save your profile to apply the change.");
    } catch (err) {
      setPhotoPreview("");
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = () => {
    setForm((current) => ({
      ...current,
      profilePicture: "",
    }));
    setPhotoPreview("");
    setSuccess("Photo removed. Save your profile to apply the change.");
  };

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First name and last name are required.");
      setActiveTab("personal");
      return;
    }

    if (!/^\+216\d{8}$/.test(form.tel.trim())) {
      setError("Phone number must follow this format: +21650123456");
      setActiveTab("personal");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put("/providers/profile", {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        tel: form.tel.trim(),
        city: form.city.trim(),
        description: form.description.trim(),
        businessName: form.businessName.trim(),
        vehicle: form.vehicle.trim(),
      });

      const user: ProviderProfileData = response.data.user;

      const values: ProfileForm = {
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        tel: user.tel || "",
        city: user.city || "",
        description: user.description || "",
        businessName: user.businessName || "",
        vehicle: user.vehicle || "",
        profilePicture: user.profilePicture || "",
      };

      setProfile(user);
      setForm(values);
      setOriginalForm(values);
      setPhotoPreview("");
      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not save your profile.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const providerLabel = (type: string) => {
    const labels: Record<string, string> = {
      driver: "Driver",
      courier: "Courier",
      company: "Company",
    };
    return labels[type] || type || "Provider";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not available";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Not available";
    return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  };

  const inputClass =
    "mt-2 w-full min-w-0 border border-[#D9DDCF] bg-white px-3 py-2.5 text-sm text-[#183D32] outline-none transition-all placeholder:text-[#A1A797] focus:border-[#315D49] focus:ring-2 focus:ring-[#315D49]/20";

  const labelClass =
    "text-[10px] font-semibold uppercase tracking-[0.13em] text-[#7C8578]";

  const fieldClass = "min-w-0";

  const renderValue = (value?: string, extraClassName = "") => (
    <p
      className={`wrap-break-word text-sm font-medium text-[#183D32] ${extraClassName}`}
    >
      {value && value.trim() !== "" ? value : "Not provided"}
    </p>
  );

  if (loading) {
    return (
      <section className="flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] min-h-0 items-center justify-center bg-[#F1F1E6] md:h-[calc(100dvh-40px)]">
        <div className="flex flex-col items-center gap-3 text-[#183D32]">
          <Loader2 size={28} className="animate-spin" />
          <p className="text-sm">Loading your profile...</p>
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] min-h-0 flex-col items-center justify-center gap-4 border border-[#D9DDCF] bg-[#F1F1E6] p-6 text-center md:h-[calc(100dvh-40px)]">
        <AlertCircle size={32} className="text-red-700" />
        <p className="font-semibold text-[#183D32]">
          Could not load your profile
        </p>
        <p className="max-w-md text-sm text-[#7C8578]">
          {error || "An unknown error occurred."}
        </p>
        <button
          onClick={loadProfile}
          className="bg-[#183D32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#285343]"
        >
          Try again
        </button>
      </section>
    );
  }

  const displayName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || "Provider";
  const imageSource = photoPreview || form.profilePicture;

  return (
    <section className="flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] min-h-0 w-full flex-col overflow-hidden border border-[#315D49] bg-[#F1F1E6] shadow-[0_12px_40px_rgba(24,61,50,0.10)] md:h-[calc(100dvh-40px)]">
      {/* Compact header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 bg-[#183D32] px-3 py-3 sm:px-5 md:px-6">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C58A36]">
            YOUR PUBLIC IDENTITY
          </p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-[#F1F1E6] md:text-2xl">
            Provider profile
          </h1>
        </div>

        {!editing ? (
          <button
            onClick={startEditing}
            className="flex shrink-0 items-center justify-center gap-2 bg-[#C58A36] px-4 py-2.5 text-xs font-semibold text-[#183D32] transition-colors hover:bg-[#D9A34E]"
          >
            <Pencil size={14} />
            Edit profile
          </button>
        ) : (
          <div className="flex shrink-0 gap-2">
            <button
              onClick={cancelEditing}
              disabled={saving || uploading}
              className="flex items-center justify-center gap-2 border border-[#77917C] px-3 py-2.5 text-xs font-semibold text-[#F1F1E6] transition-colors hover:bg-[#285343] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X size={14} />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || uploading}
              className="flex items-center justify-center gap-2 bg-[#C58A36] px-4 py-2.5 text-xs font-semibold text-[#183D32] transition-colors hover:bg-[#D9A34E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        )}
      </header>

      {/* Feedback Messages */}
      {(error || success) && (
        <div
          role="alert"
          aria-live="polite"
          className={`flex shrink-0 items-center gap-2 border-b px-4 py-2 text-xs ${
            error
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-[#B7D2B8] bg-[#E6F0E4] text-[#315D49]"
          }`}
        >
          {error ? (
            <AlertCircle size={14} className="shrink-0" />
          ) : (
            <CheckCircle2 size={14} className="shrink-0" />
          )}
          <span className="min-w-0">{error || success}</span>
          <button
            onClick={() => {
              setError("");
              setSuccess("");
            }}
            className="ml-auto shrink-0 opacity-70 transition-opacity hover:opacity-100"
            aria-label="Dismiss message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-2 sm:gap-3 sm:p-3 lg:grid lg:grid-cols-[minmax(190px,0.72fr)_minmax(0,1.8fr)] lg:gap-4 lg:p-4">
        {/* Left identity panel - large screens only */}
        <aside className="hidden flex-col border border-[#D9DDCF] bg-white/60 lg:flex lg:min-h-0 lg:flex-1 lg:overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col items-center justify-center overflow-y-auto p-4 text-center">
            <div className="relative mb-3 shrink-0">
              <div className="flex size-20 items-center justify-center overflow-hidden border border-[#315D49] bg-[#183D32] sm:size-24">
                {imageSource ? (
                  <img
                    src={imageSource}
                    alt={`${displayName} profile`}
                    className="size-full object-cover"
                  />
                ) : (
                  <UserRound size={34} className="text-[#F1F1E6]" />
                )}
              </div>

              {editing && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    aria-label="Change profile photo"
                    className="absolute -bottom-2 -right-2 flex size-8 items-center justify-center border-2 border-[#F1F1E6] bg-[#C58A36] text-[#183D32] transition-colors hover:bg-[#D9A34E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Camera size={14} />
                    )}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </>
              )}
            </div>

            {editing && (
              <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1 border border-[#D9DDCF] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#315D49] transition-colors hover:bg-[#F1F1E6] disabled:cursor-not-allowed"
                >
                  <ImagePlus size={12} />
                  {uploading ? "Uploading..." : "Change photo"}
                </button>

                {form.profilePicture && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="flex items-center gap-1 border border-red-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-red-700 transition-colors hover:bg-red-50"
                  >
                    <Trash2 size={12} />
                    Remove
                  </button>
                )}
              </div>
            )}

            <h2 className="max-w-full wrap-break-word text-lg font-semibold text-[#183D32]">
              {displayName}
            </h2>
            <p className="mt-1 break-all text-[10px] text-[#7C8578]">
              @{profile.userName}
            </p>

            <span className="mt-2 border border-[#D9DDCF] bg-white px-2.5 py-1 text-[10px] font-medium text-[#315D49]">
              {providerLabel(profile.providerType)}
            </span>

            <div className="mt-3 flex items-center gap-1.5">
              <ShieldCheck
                size={14}
                className={
                  profile.verificationStatus === "verified"
                    ? "text-[#267A5B]"
                    : "text-[#C58A36]"
                }
              />
              <span className="text-[10px] font-medium text-[#315D49]">
                {profile.verificationStatus === "verified"
                  ? "Verified provider"
                  : "Not verified"}
              </span>
            </div>

            {editing && (
              <p className="mt-2 max-w-45 text-[10px] leading-relaxed text-[#7C8578]">
                JPG, PNG or WebP · Maximum 5 MB
              </p>
            )}

            <div className="mt-5 w-full border-t border-[#D9DDCF] pt-4 text-left">
              <p className={labelClass}>LOCATION</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#315D49]">
                <MapPin size={14} className="shrink-0" />
                <span className="wrap-break-word">
                  {profile.city || "Location not set"}
                </span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid shrink-0 grid-cols-2 border-t border-[#D9DDCF] bg-white/40">
            <div className="border-r border-[#D9DDCF] px-3 py-3">
              <div className="flex items-center gap-1.5">
                <Star size={13} className="text-[#C58A36]" />
                <span className="text-base font-semibold text-[#183D32]">
                  {Number(profile.rating || 0).toFixed(1)}
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#7C8578]">
                {profile.totalReviews} reviews
              </p>
            </div>

            <div className="px-3 py-3">
              <div className="flex items-center gap-1.5">
                <Route size={13} className="text-[#C58A36]" />
                <span className="text-base font-semibold text-[#183D32]">
                  {profile.completedTrips || 0}
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#7C8578]">
                Completed trips
              </p>
            </div>
          </div>
        </aside>

        {/* Right tab workspace */}
        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-[#D9DDCF] bg-white/50">
          {/* Tabs */}
          <div className="flex shrink-0 overflow-x-auto border-b border-[#D9DDCF] px-2 pt-2 sm:px-4">
            {tabs
              .filter(
                (tab) =>
                  tab.id !== "business" || profile.providerType === "company",
              )
              .map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError("");
                      setSuccess("");
                    }}
                    className={`relative flex shrink-0 items-center gap-2 px-3 py-3 text-[11px] font-semibold transition-colors sm:px-5 ${
                      active
                        ? "text-[#183D32]"
                        : "text-[#8A927F] hover:text-[#315D49]"
                    }`}
                  >
                    <Icon size={15} />
                    {tab.label}
                    {active && (
                      <span className="absolute inset-x-3 bottom-0 h-0.5 bg-[#C58A36] sm:inset-x-5" />
                    )}
                  </button>
                );
              })}
          </div>

          {/* Tab heading */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D9DDCF] px-3 py-3 sm:px-5">
            <div className="min-w-0">
              <p className={labelClass}>
                {activeTab === "personal"
                  ? "ACCOUNT INFORMATION"
                  : activeTab === "vehicle"
                    ? "TRANSPORT INFORMATION"
                    : activeTab === "business"
                      ? "BUSINESS INFORMATION"
                      : "PROVIDER OVERVIEW"}
              </p>
              <h2 className="mt-0.5 text-sm font-semibold text-[#183D32]">
                {activeTab === "personal"
                  ? "Personal details"
                  : activeTab === "vehicle"
                    ? "Vehicle details"
                    : activeTab === "business"
                      ? "Company profile"
                      : "About your service"}
              </h2>
            </div>

            {editing && (
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#C58A36]">
                Editing
              </span>
            )}
          </div>

          {/* Scrollable tab content */}
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-3 sm:p-4 lg:p-5">
            {activeTab === "personal" && (
              <div className="space-y-5">
                {/* Compact identity preview for small and medium screens */}
                <div className="flex min-w-0 items-center gap-3 border-b border-[#D9DDCF] pb-4 lg:hidden">
                  <div className="relative shrink-0">
                    <div className="flex size-14 items-center justify-center overflow-hidden border border-[#315D49] bg-[#183D32] sm:size-16">
                      {imageSource ? (
                        <img
                          src={imageSource}
                          alt={`${displayName} profile`}
                          className="size-full object-cover"
                        />
                      ) : (
                        <UserRound size={26} className="text-[#F1F1E6]" />
                      )}
                    </div>

                    {editing && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        aria-label="Change profile photo"
                        className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center border-2 border-[#F1F1E6] bg-[#C58A36] text-[#183D32] disabled:opacity-60"
                      >
                        {uploading ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Camera size={12} />
                        )}
                      </button>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word text-sm font-semibold text-[#183D32]">
                      {displayName}
                    </h3>
                    <p className="mt-0.5 break-all text-[10px] text-[#7C8578]">
                      @{profile.userName}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="border border-[#D9DDCF] bg-white px-2 py-0.5 text-[9px] font-medium text-[#315D49]">
                        {providerLabel(profile.providerType)}
                      </span>
                      <span className="flex items-center gap-1 text-[9px] font-medium text-[#315D49]">
                        <ShieldCheck
                          size={12}
                          className={
                            profile.verificationStatus === "verified"
                              ? "text-[#267A5B]"
                              : "text-[#C58A36]"
                          }
                        />
                        {profile.verificationStatus === "verified"
                          ? "Verified"
                          : "Not verified"}
                      </span>
                    </div>
                    {editing && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="flex items-center gap-1 border border-[#D9DDCF] bg-white px-2 py-1 text-[9px] font-semibold text-[#315D49] disabled:opacity-60"
                        >
                          <ImagePlus size={11} />
                          {uploading ? "Uploading..." : "Change photo"}
                        </button>
                        {form.profilePicture && (
                          <button
                            type="button"
                            onClick={removePhoto}
                            className="flex items-center gap-1 border border-red-200 bg-white px-2 py-1 text-[9px] font-semibold text-red-700"
                          >
                            <Trash2 size={11} />
                            Remove
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="hidden shrink-0 text-right sm:block">
                    <div className="flex items-center justify-end gap-1">
                      <Star size={12} className="text-[#C58A36]" />
                      <span className="text-sm font-semibold text-[#183D32]">
                        {Number(profile.rating || 0).toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[9px] text-[#7C8578]">
                      {profile.totalReviews} reviews
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-1">
                      <Route size={11} className="text-[#C58A36]" />
                      <span className="text-[10px] font-medium text-[#183D32]">
                        {profile.completedTrips || 0} trips
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compact mobile statistics and location */}
                <div className="grid grid-cols-3 gap-2 lg:hidden sm:hidden">
                  <div className="border border-[#D9DDCF] bg-white/60 p-2">
                    <Star size={12} className="text-[#C58A36]" />
                    <p className="mt-1 text-sm font-semibold text-[#183D32]">
                      {Number(profile.rating || 0).toFixed(1)}
                    </p>
                    <p className="text-[9px] text-[#7C8578]">Rating</p>
                  </div>
                  <div className="border border-[#D9DDCF] bg-white/60 p-2">
                    <UserRound size={12} className="text-[#C58A36]" />
                    <p className="mt-1 text-sm font-semibold text-[#183D32]">
                      {profile.totalReviews || 0}
                    </p>
                    <p className="text-[9px] text-[#7C8578]">Reviews</p>
                  </div>
                  <div className="border border-[#D9DDCF] bg-white/60 p-2">
                    <Route size={12} className="text-[#C58A36]" />
                    <p className="mt-1 text-sm font-semibold text-[#183D32]">
                      {profile.completedTrips || 0}
                    </p>
                    <p className="text-[9px] text-[#7C8578]">Trips</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-[#7C8578] lg:hidden">
                  <MapPin size={13} className="shrink-0" />
                  <span className="wrap-break-word">
                    {profile.city || "Location not set"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                  <div className={fieldClass}>
                    <label className={labelClass}>First name</label>
                    {editing ? (
                      <input
                        className={inputClass}
                        value={form.firstName}
                        onChange={(e) =>
                          updateField("firstName", e.target.value)
                        }
                        maxLength={50}
                      />
                    ) : (
                      renderValue(profile.firstName, "mt-2")
                    )}
                  </div>

                  <div className={fieldClass}>
                    <label className={labelClass}>Last name</label>
                    {editing ? (
                      <input
                        className={inputClass}
                        value={form.lastName}
                        onChange={(e) =>
                          updateField("lastName", e.target.value)
                        }
                        maxLength={50}
                      />
                    ) : (
                      renderValue(profile.lastName, "mt-2")
                    )}
                  </div>

                  <div className={fieldClass}>
                    <label className={labelClass}>Email address</label>
                    <div className="mt-2 flex min-w-0 items-center gap-2">
                      <Mail size={14} className="shrink-0 text-[#8A927F]" />
                      <p className="break-all text-sm font-medium text-[#183D32]">
                        {profile.email}
                      </p>
                    </div>
                    <p className="mt-1 text-[10px] text-[#8A927F]">Read only</p>
                  </div>

                  <div className={fieldClass}>
                    <label className={labelClass}>Phone number</label>
                    {editing ? (
                      <input
                        className={inputClass}
                        type="tel"
                        placeholder="+21650123456"
                        value={form.tel}
                        onChange={(e) => updateField("tel", e.target.value)}
                      />
                    ) : (
                      <div className="mt-2 flex items-center gap-2">
                        <Phone size={14} className="shrink-0 text-[#8A927F]" />
                        {renderValue(profile.tel)}
                      </div>
                    )}
                  </div>

                  <div className={fieldClass}>
                    <label className={labelClass}>City / Governorate</label>
                    {editing ? (
                      <input
                        className={inputClass}
                        placeholder="e.g. Ariana"
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        maxLength={100}
                      />
                    ) : (
                      <div className="mt-2 flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-[#8A927F]" />
                        {renderValue(profile.city)}
                      </div>
                    )}
                  </div>

                  <div className={fieldClass}>
                    <label className={labelClass}>Username</label>
                    {renderValue(`@${profile.userName}`, "mt-2")}
                    <p className="mt-1 text-[10px] text-[#8A927F]">Read only</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "vehicle" && (
              <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Provider type</label>
                  {renderValue(providerLabel(profile.providerType), "mt-2")}
                  <p className="mt-1 text-[10px] text-[#8A927F]">Read only</p>
                </div>

                <div>
                  <label className={labelClass}>Vehicle category</label>
                  {renderValue(profile.vehicleType, "mt-2")}
                  <p className="mt-1 text-[10px] text-[#8A927F]">
                    Assigned during registration
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Vehicle details</label>
                  {editing ? (
                    <input
                      className={inputClass}
                      placeholder="Vehicle model or other details"
                      value={form.vehicle}
                      onChange={(e) => updateField("vehicle", e.target.value)}
                      maxLength={100}
                    />
                  ) : (
                    renderValue(profile.vehicle, "mt-2")
                  )}
                </div>

                <div className="border border-[#D9DDCF] bg-[#F1F1E6] p-4 sm:col-span-2">
                  <div className="flex items-start gap-3">
                    <Car size={20} className="shrink-0 text-[#C58A36]" />
                    <div>
                      <p className="text-xs font-semibold text-[#183D32]">
                        Your transport information
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#7C8578]">
                        Keep your vehicle information accurate so customers
                        understand which transport service you offer.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "business" && (
              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label className={labelClass}>Business name</label>
                  {editing ? (
                    <div className="relative">
                      <Building2
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A927F]"
                      />
                      <input
                        className={`${inputClass} pl-9`}
                        placeholder="Your company name"
                        value={form.businessName}
                        onChange={(e) =>
                          updateField("businessName", e.target.value)
                        }
                        maxLength={100}
                      />
                    </div>
                  ) : (
                    renderValue(profile.businessName, "mt-2")
                  )}
                </div>

                <div>
                  <label className={labelClass}>Business location</label>
                  <div className="mt-2 flex items-center gap-2">
                    <MapPin size={15} className="shrink-0 text-[#8A927F]" />
                    {renderValue(profile.city)}
                  </div>
                </div>

                <div className="border border-[#D9DDCF] bg-[#F1F1E6] p-4">
                  <p className="text-xs font-semibold text-[#183D32]">
                    Company account
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#7C8578]">
                    Your company name and location help customers identify your
                    business when browsing provider listings.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "about" && (
              <div className="flex flex-col gap-5">
                <div>
                  <label className={labelClass}>About your service</label>
                  {editing ? (
                    <>
                      <textarea
                        className={`${inputClass} min-h-28 resize-y`}
                        placeholder="Introduce yourself and describe the service you provide..."
                        value={form.description}
                        onChange={(e) =>
                          updateField("description", e.target.value)
                        }
                        maxLength={300}
                      />
                      <p className="mt-1 text-right text-[10px] text-[#8A927F]">
                        {form.description.length}/300
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#315D49]">
                      {profile.description || "No description added yet."}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="border border-[#D9DDCF] bg-white/60 p-3">
                    <Star size={15} className="text-[#C58A36]" />
                    <p className="mt-2 text-lg font-semibold text-[#183D32]">
                      {Number(profile.rating || 0).toFixed(1)}
                    </p>
                    <p className="text-[10px] text-[#7C8578]">Rating</p>
                  </div>

                  <div className="border border-[#D9DDCF] bg-white/60 p-3">
                    <UserRound size={15} className="text-[#C58A36]" />
                    <p className="mt-2 text-lg font-semibold text-[#183D32]">
                      {profile.totalReviews || 0}
                    </p>
                    <p className="text-[10px] text-[#7C8578]">Reviews</p>
                  </div>

                  <div className="col-span-2 border border-[#D9DDCF] bg-white/60 p-3 sm:col-span-1">
                    <Route size={15} className="text-[#C58A36]" />
                    <p className="mt-2 text-lg font-semibold text-[#183D32]">
                      {profile.completedTrips || 0}
                    </p>
                    <p className="text-[10px] text-[#7C8578]">
                      Completed trips
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#D9DDCF] pt-4">
                  <p className={labelClass}>MEMBERSHIP</p>
                  <p className="mt-2 text-sm font-medium text-[#183D32]">
                    {formatDate(profile.createdAt)}
                  </p>
                  <p className="mt-1 text-[10px] text-[#7C8578]">
                    Member since
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center gap-2 border-t border-[#D9DDCF] bg-white/40 px-3 py-3 sm:px-5">
            <CheckCircle2 size={14} className="shrink-0 text-[#C58A36]" />
            <p className="text-[10px] text-[#7C8578]">
              Your provider information is managed securely.
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
