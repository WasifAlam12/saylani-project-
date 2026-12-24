
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  Leaf, UserRound, HeartHandshake, Mail, Phone,
  MapPin, LockKeyhole, Eye, EyeOff, ArrowRight,
  ShieldCheck, Users, CheckCircle2, AtSign
} from "lucide-react";
import { registerAction } from "@/action/auth/register";

const initialState = { error: "", success: "" };

const areas = [
  "Gulshan-e-Iqbal", "North Nazimabad", "Nazimabad",
  "DHA", "Clifton", "Saddar", "Malir", "Korangi",
  "Gulistan-e-Johar", "Federal B Area", "PECHS",
  "Liaquatabad", "Other"
];

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

  const [accountType, setAccountType] = useState("individual");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <main className="min-h-screen bg-[#F4F7F5] lg:grid lg:grid-cols-2">

      {/* LEFT BRAND PANEL */}
      <aside className="relative flex min-h-[350px] flex-col justify-between overflow-hidden bg-[#073B2B] px-8 py-9 text-white sm:px-12 lg:min-h-screen lg:px-16 lg:py-12">

        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-20 top-36 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#087F5B]/20 blur-3xl" />

        <Link href="/" className="relative z-10 flex w-fit items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A36A]">
            <Leaf size={25} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold">ReUse</h1>
            <p className="text-[9px] tracking-[2px] text-white/50">
              BY VIEW CORP
            </p>
          </div>
        </Link>

        <div className="relative z-10 my-14 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[10px] font-semibold tracking-wider text-[#B7E9CB]">
            <span className="h-2 w-2 rounded-full bg-[#37D982]" />
            JOIN THE REUSE COMMUNITY
          </span>

          <h2 className="mt-8 text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl xl:text-6xl">
            A small step
            <br />
            for you.
            <br />
            <span className="text-[#39D982]">A better world.</span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
            Sell responsibly, discover affordable products,
            and donate directly to organizations that need them.
          </p>

          <div className="mt-10 space-y-4">
            {[
              {
                icon: Users,
                title: "One community",
                description: "Connect with buyers and sellers."
              },
              {
                icon: HeartHandshake,
                title: "Direct donations",
                description: "Support NGOs without middlemen."
              },
              {
                icon: ShieldCheck,
                title: "Trust matters",
                description: "Build a reliable community profile."
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.06] p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#16A36A]/20 text-[#39D982]">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold">{item.title}</h3>
                    <p className="mt-1 text-[10px] text-white/55">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex justify-between gap-3 text-[10px] text-white/40">
          <span>© 2026 ReUse by View Corp</span>
          <span>Karachi, Pakistan</span>
        </div>
      </aside>

      {/* REGISTER PANEL */}
      <section className="flex items-center justify-center px-5 py-12 sm:px-8 lg:min-h-screen lg:py-10">
        <div className="w-full max-w-[520px]">

          <div className="mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#087F5B]">
              <UserRound size={24} />
            </div>

            <span className="text-[10px] font-extrabold tracking-[2px] text-[#087F5B]">
              CREATE YOUR ACCOUNT
            </span>

            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#17221D]">
              Join ReUse today
            </h2>

            <p className="mt-2 text-sm text-[#718078]">
              Complete your details to build your profile.
            </p>
          </div>

          <form action={formAction} className="space-y-5">

            {/* ACCOUNT TYPE */}
            <div>
              <label className="mb-2 block text-xs font-bold text-[#26352D]">
                Account type
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType("individual")}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                    accountType === "individual"
                      ? "border-[#087F5B] bg-[#E8F5EE] text-[#087F5B] ring-2 ring-[#087F5B]/10"
                      : "border-[#E5EAE7] bg-white text-[#718078] hover:border-[#087F5B]"
                  }`}
                >
                  <UserRound size={22} />
                  <span>
                    <strong className="block text-xs">Individual</strong>
                    <small className="mt-1 block text-[10px]">Personal account</small>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType("ngo")}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                    accountType === "ngo"
                      ? "border-[#087F5B] bg-[#E8F5EE] text-[#087F5B] ring-2 ring-[#087F5B]/10"
                      : "border-[#E5EAE7] bg-white text-[#718078] hover:border-[#087F5B]"
                  }`}
                >
                  <HeartHandshake size={22} />
                  <span>
                    <strong className="block text-xs">NGO</strong>
                    <small className="mt-1 block text-[10px]">Organization</small>
                  </span>
                </button>
              </div>

              <input type="hidden" name="account_type" value={accountType} />
            </div>

            {/* PERSONAL DETAILS */}
            <div>
              <h3 className="mb-3 text-sm font-bold text-[#17221D]">
                Personal information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <InputField
                  label={accountType === "ngo" ? "Contact person's name" : "Full name"}
                  name="full_name"
                  placeholder="Your full name"
                  icon={<UserRound size={17} />}
                  required
                />

                <InputField
                  label="Username"
                  name="username"
                  placeholder="Choose username"
                  icon={<AtSign size={17} />}
                  required
                />

                <InputField
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  icon={<Mail size={17} />}
                  required
                />

                <InputField
                  label="Phone number"
                  name="phone"
                  type="tel"
                  placeholder="03XXXXXXXXX"
                  icon={<Phone size={17} />}
                  required
                />

              </div>
            </div>

            {/* NGO DETAILS */}
            {accountType === "ngo" && (
              <div className="rounded-xl border border-[#B9E4CC] bg-[#F0FAF4] p-4">
                <h3 className="mb-3 text-sm font-bold text-[#075C43]">
                  Organization details
                </h3>

                <div className="space-y-3">
                  <InputField
                    label="NGO / Organization name"
                    name="organization_name"
                    placeholder="Organization name"
                    icon={<HeartHandshake size={17} />}
                    required
                  />

                  <InputField
                    label="Registration number"
                    name="registration_number"
                    placeholder="Official registration number"
                    icon={<ShieldCheck size={17} />}
                    required
                  />
                </div>

                <p className="mt-3 text-[10px] leading-5 text-[#47765A]">
                  NGO accounts require admin verification. Registration does
                  not automatically grant verified status.
                </p>
              </div>
            )}

            {/* LOCATION */}
            <div>
              <h3 className="mb-3 text-sm font-bold text-[#17221D]">
                Your location
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <InputField
                  label="City"
                  name="city"
                  placeholder="Karachi"
                  icon={<MapPin size={17} />}
                  defaultValue="Karachi"
                  required
                />

                <div>
                  <label htmlFor="area" className="mb-2 block text-xs font-semibold text-[#26352D]">
                    Area
                  </label>

                  <select
                    id="area"
                    name="area"
                    required
                    defaultValue=""
                    className="h-[46px] w-full rounded-lg border border-[#E5EAE7] bg-white px-3 text-xs text-[#17221D] outline-none transition focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/10"
                  >
                    <option value="" disabled>Select your area</option>
                    {areas.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <h3 className="mb-3 text-sm font-bold text-[#17221D]">
                Security
              </h3>

              <div className="space-y-4">

                <PasswordField
                  label="Password"
                  name="password"
                  visible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                />

                <PasswordField
                  label="Confirm password"
                  name="confirm_password"
                  visible={showConfirm}
                  onToggle={() => setShowConfirm(!showConfirm)}
                />

              </div>
            </div>

            {/* TERMS */}
            <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-[#718078]">
              <input
                type="checkbox"
                name="terms"
                value="accepted"
                required
                className="mt-1 h-4 w-4 accent-[#087F5B]"
              />
              <span>
                I agree to ReUse's{" "}
                <Link href="/terms" className="font-bold text-[#087F5B] hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-bold text-[#087F5B] hover:underline">
                  Privacy Policy
                </Link>.
              </span>
            </label>

            {/* SERVER RESPONSE */}
            {state.error && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {state.error}
              </div>
            )}

            {state.success && (
              <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
                {state.success}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={isPending}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#087F5B] text-sm font-bold text-white shadow-lg shadow-[#087F5B]/15 transition hover:-translate-y-0.5 hover:bg-[#075C43] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Creating account..." : "Create my account"}
              {!isPending && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="mt-7 border-t border-[#E5EAE7] pt-5 text-center">
            <p className="text-xs text-[#718078]">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#087F5B] hover:underline">
                Sign in
              </Link>
            </p>

            <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-[#84938A]">
              <CheckCircle2 size={14} />
              Your information is handled securely.
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}

/* Reusable input */
function InputField({
  label,
  name,
  placeholder,
  icon,
  type = "text",
  required = false,
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder: string;
  icon: React.ReactNode;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-xs font-semibold text-[#26352D]">
        {label}
      </label>

      <div className="flex h-[46px] items-center gap-3 rounded-lg border border-[#E5EAE7] bg-white px-3 transition focus-within:border-[#087F5B] focus-within:ring-2 focus-within:ring-[#087F5B]/10">
        <span className="shrink-0 text-[#94A29A]">{icon}</span>
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          defaultValue={defaultValue}
          required={required}
          className="h-full w-full min-w-0 bg-transparent text-xs text-[#17221D] outline-none placeholder:text-[#A5AEA9]"
        />
      </div>
    </div>
  );
}

/* Reusable password input */
function PasswordField({
  label,
  name,
  visible,
  onToggle,
}: {
  label: string;
  name: string;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-xs font-semibold text-[#26352D]">
        {label}
      </label>

      <div className="flex h-[46px] items-center gap-3 rounded-lg border border-[#E5EAE7] bg-white px-3 transition focus-within:border-[#087F5B] focus-within:ring-2 focus-within:ring-[#087F5B]/10">
        <LockKeyhole size={17} className="shrink-0 text-[#94A29A]" />

        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          placeholder="Minimum 8 characters"
          minLength={8}
          required
          autoComplete={name === "password" ? "new-password" : "off"}
          className="h-full w-full min-w-0 bg-transparent text-xs text-[#17221D] outline-none placeholder:text-[#A5AEA9]"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="shrink-0 text-[#94A29A] hover:text-[#087F5B]"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}
