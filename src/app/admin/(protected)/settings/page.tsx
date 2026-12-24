
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Settings = {
  id?: number;
  platform_name: string;
  tagline: string;
  support_email: string;
  contact_number: string;
  registration_enabled: boolean;
  ngo_registration_enabled: boolean;
  listing_approval_required: boolean;
  donation_approval_required: boolean;
  verified_ngo_required: boolean;
  sponsored_ads_enabled: boolean;
  maintenance_mode: boolean;
  max_active_listings: number;
  minimum_listing_price: number;
  maximum_listing_price: number;
};

const defaults: Settings = {
  platform_name: "ReUse",
  tagline: "Sell Fair. Donate Direct. Zero Middlemen.",
  support_email: "",
  contact_number: "",
  registration_enabled: true,
  ngo_registration_enabled: true,
  listing_approval_required: true,
  donation_approval_required: true,
  verified_ngo_required: true,
  sponsored_ads_enabled: true,
  maintenance_mode: false,
  max_active_listings: 10,
  minimum_listing_price: 0,
  maximum_listing_price: 1000000,
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        setError(error.message);
      } else if (data) {
        setSettings({ ...defaults, ...data });
      }

      setLoading(false);
    }

    void loadSettings();
  }, [supabase]);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setMessage("");
  }

  async function saveSettings() {
    setSaving(true);
    setMessage("");
    setError("");

    if (
      settings.minimum_listing_price < 0 ||
      settings.maximum_listing_price < settings.minimum_listing_price ||
      settings.max_active_listings < 1
    ) {
      setError("Please enter valid marketplace limits.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("platform_settings")
      .upsert(
        {
          id: 1,
          platform_name: settings.platform_name.trim(),
          tagline: settings.tagline.trim(),
          support_email: settings.support_email.trim(),
          contact_number: settings.contact_number.trim(),
          registration_enabled: settings.registration_enabled,
          ngo_registration_enabled: settings.ngo_registration_enabled,
          listing_approval_required: settings.listing_approval_required,
          donation_approval_required: settings.donation_approval_required,
          verified_ngo_required: settings.verified_ngo_required,
          sponsored_ads_enabled: settings.sponsored_ads_enabled,
          maintenance_mode: settings.maintenance_mode,
          max_active_listings: settings.max_active_listings,
          minimum_listing_price: settings.minimum_listing_price,
          maximum_listing_price: settings.maximum_listing_price,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setError(error.message);
    } else {
      setMessage("Settings saved successfully.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center text-gray-500">
        Loading platform settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Platform Configuration
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Settings
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage ReUse platform preferences and marketplace rules.
          </p>
        </div>

        <button
          onClick={saveSettings}
          disabled={saving}
          className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {message && (
        <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <SettingsSection title="General Settings" description="Basic platform information.">
        <Field label="Platform Name">
          <input value={settings.platform_name} onChange={(e) => update("platform_name", e.target.value)} className="setting-input" />
        </Field>
        <Field label="Platform Tagline">
          <input value={settings.tagline} onChange={(e) => update("tagline", e.target.value)} className="setting-input" />
        </Field>
        <Field label="Support Email">
          <input type="email" value={settings.support_email} onChange={(e) => update("support_email", e.target.value)} className="setting-input" />
        </Field>
        <Field label="Contact Number">
          <input value={settings.contact_number} onChange={(e) => update("contact_number", e.target.value)} className="setting-input" />
        </Field>
      </SettingsSection>

      <SettingsSection title="User Registration" description="Control who can register on ReUse.">
        <Toggle label="Allow New Registrations" description="Allow new individual accounts." checked={settings.registration_enabled} onChange={(v) => update("registration_enabled", v)} />
        <Toggle label="Allow NGO Registration" description="Allow organizations to submit verification requests." checked={settings.ngo_registration_enabled} onChange={(v) => update("ngo_registration_enabled", v)} />
      </SettingsSection>

      <SettingsSection title="Marketplace Settings" description="Configure listing moderation and limits.">
        <Toggle label="Require Listing Approval" description="New listings remain pending until an admin reviews them." checked={settings.listing_approval_required} onChange={(v) => update("listing_approval_required", v)} />
        <Field label="Maximum Active Listings Per User">
          <input type="number" min="1" value={settings.max_active_listings} onChange={(e) => update("max_active_listings", Number(e.target.value))} className="setting-input" />
        </Field>
        <Field label="Minimum Listing Price (PKR)">
          <input type="number" min="0" value={settings.minimum_listing_price} onChange={(e) => update("minimum_listing_price", Number(e.target.value))} className="setting-input" />
        </Field>
        <Field label="Maximum Listing Price (PKR)">
          <input type="number" min="0" value={settings.maximum_listing_price} onChange={(e) => update("maximum_listing_price", Number(e.target.value))} className="setting-input" />
        </Field>
      </SettingsSection>

      <SettingsSection title="Donation Settings" description="Protect direct donations and NGO verification.">
        <Toggle label="Require Donation Approval" description="Review donation requests before processing." checked={settings.donation_approval_required} onChange={(v) => update("donation_approval_required", v)} />
        <Toggle label="Require Verified NGO" description="Only verified NGOs can receive donations." checked={settings.verified_ngo_required} onChange={(v) => update("verified_ngo_required", v)} />
      </SettingsSection>

      <SettingsSection title="Sponsored Ads" description="Manage promoted listings.">
        <Toggle label="Enable Sponsored Ads" description="Allow sponsored listing campaigns on the platform." checked={settings.sponsored_ads_enabled} onChange={(v) => update("sponsored_ads_enabled", v)} />
      </SettingsSection>

      <SettingsSection title="Security & Maintenance" description="Control platform availability.">
        <Toggle label="Maintenance Mode" description="Maintenance mode must also be enforced by middleware or server-side route checks." checked={settings.maintenance_mode} onChange={(v) => update("maintenance_mode", v)} />
      </SettingsSection>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="font-semibold text-amber-900">Important</p>
        <p className="mt-2 text-sm leading-6 text-amber-800">
          Saving these values only stores configuration. Registration,
          listing limits, donation rules, sponsored ads and maintenance mode
          must read and enforce these settings in their respective server
          actions before they actually affect the platform.
        </p>
      </div>

      <div className="text-xs text-gray-400">
        ReUse Admin Panel · Platform Version 1.0.0
      </div>
    </div>
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E5ECE7] bg-white p-6">
      <div className="mb-5 border-b border-gray-100 pb-4">
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 p-4">
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-emerald-600" : "bg-gray-300"
        }`}
      >
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
          checked ? "left-6" : "left-1"
        }`} />
      </button>
    </div>
  );
}
