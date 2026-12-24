
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Listing = {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  condition: string | null;
  listing_type: string;
  category: string | null;
  city: string | null;
  area: string | null;
  image_urls: string[] | null;
  status: string;
  created_at: string;
};

type Tab = "all" | "mine" | "create";

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

const CATEGORIES = [
  "Furniture",
  "Electronics",
  "Clothing",
  "Books",
  "Home Appliances",
  "Kitchen",
  "Sports",
  "Toys",
  "Other",
];

export default function ListingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<Tab>(
    searchParams.get("tab") === "create"
      ? "create"
      : searchParams.get("tab") === "mine"
        ? "mine"
        : "all"
  );

  const [listings, setListings] = useState<Listing[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("good");
  const [listingType, setListingType] = useState("sale");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [editingId, setEditingId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editStatus, setEditStatus] = useState("");

  const [activeRequest, setActiveRequest] = useState(0);

  const loadListings = useCallback(async () => {
    const request = activeRequest + 1;
    setActiveRequest(request);
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      let query = supabase
        .from("listings")
        .select(
          "id,title,description,price,condition,listing_type,category,city,area,image_urls,status,created_at"
        )
        .order("created_at", { ascending: false })
        .limit(100);

      if (tab === "mine") {
        query = query.eq("user_id", user.id);
      } else {
        query = query.eq("status", "approved");
      }

      const { data, error: queryError } = await query;

      if (request !== activeRequest + 1) return;

      if (queryError) {
        console.error("Listings error:", queryError);
        setError(queryError.message);
        setListings([]);
        return;
      }

      setListings((data ?? []) as Listing[]);
    } catch (err) {
      console.error(err);
      setError("Unable to load listings.");
    } finally {
      setLoading(false);
    }
  }, [tab, router]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  // Preview selected images
  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  function switchTab(nextTab: Tab) {
    setTab(nextTab);
    setError("");
    setSuccess("");
    setEditingId("");
  }

  function handleImageChange(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files);

    if (selected.length > 5) {
      setError("You can upload a maximum of 5 images.");
      return;
    }

    if (selected.some((file) => !file.type.startsWith("image/"))) {
      setError("Only image files are allowed.");
      return;
    }

    if (selected.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setImages(selected);
  }

  async function createListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const supabase = createClient();

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      if (!title.trim() || !description.trim() || !category || !city.trim()) {
        setError("Please complete all required fields.");
        return;
      }

      if (listingType === "sale") {
        const numericPrice = Number(price);

        if (!price || !Number.isFinite(numericPrice) || numericPrice <= 0) {
          setError("Enter a valid sale price.");
          return;
        }
      }

      const uploadedUrls: string[] = [];

      for (const file of images) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("listing-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("listing-images")
          .getPublicUrl(filePath);

        uploadedUrls.push(data.publicUrl);
      }

      const { error: insertError } = await supabase
        .from("listings")
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim(),
          price: listingType === "donation" ? 0 : Number(price),
          category,
          condition,
          listing_type: listingType,
          city: city.trim(),
          area: area.trim() || null,
          image_urls: uploadedUrls,
          status: "pending",
        });

      if (insertError) {
        // Remove uploaded files if database insert fails.
        if (uploadedUrls.length) {
          const paths = uploadedUrls.map((url) => {
            const marker = "/listing-images/";
            return url.split(marker)[1];
          }).filter(Boolean);

          if (paths.length) {
            await supabase.storage.from("listing-images").remove(paths);
          }
        }

        throw insertError;
      }

      setTitle("");
      setDescription("");
      setPrice("");
      setCategory("");
      setCondition("good");
      setListingType("sale");
      setCity("");
      setArea("");
      setImages([]);

      setSuccess("Your listing has been submitted for admin approval.");

      setTab("mine");
      router.replace("/user/listings?tab=mine");
    } catch (err) {
      console.error("Create listing error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to create listing."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteListing(id: string) {
    if (!window.confirm("Are you sure you want to delete this listing?")) {
      return;
    }

    setDeleting(id);
    setError("");

    try {
      const supabase = createClient();

      const { error: deleteError } = await supabase
        .from("listings")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (deleteError) throw deleteError;

      setListings((current) => current.filter((item) => item.id !== id));
      setSuccess("Listing deleted successfully.");
    } catch (err) {
      console.error("Delete listing error:", err);
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting("");
    }
  }

  function startEdit(item: Listing) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description ?? "");
    setEditPrice(String(item.price ?? ""));
    setEditStatus(item.status);
    setError("");
  }

  async function saveEdit(id: string) {
    if (!editTitle.trim()) {
      setError("Title cannot be empty.");
      return;
    }

    const numericPrice = Number(editPrice);

    if (
      listings.find((item) => item.id === id)?.listing_type === "sale" &&
      (!Number.isFinite(numericPrice) || numericPrice <= 0)
    ) {
      setError("Enter a valid price.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: updateError } = await supabase
        .from("listings")
        .update({
          title: editTitle.trim(),
          description: editDescription.trim(),
          price: listings.find((item) => item.id === id)?.listing_type === "donation"
            ? 0
            : numericPrice,
          status: "pending",
        })
        .eq("id", id)
        .eq("user_id", userId);

      if (updateError) throw updateError;

      setListings((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                title: editTitle.trim(),
                description: editDescription.trim(),
                price: numericPrice,
                status: "pending",
              }
            : item
        )
      );

      setEditingId("");
      setSuccess("Listing updated and sent for review.");
    } catch (err) {
      console.error("Update listing error:", err);
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  const filteredListings = listings.filter((item) => {
    const term = search.toLowerCase();

    return (
      item.title.toLowerCase().includes(term) ||
      (item.category ?? "").toLowerCase().includes(term) ||
      (item.area ?? "").toLowerCase().includes(term)
    );
  });

  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-8 text-[#17221D] [color-scheme:light] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-emerald-700">Marketplace</p>
            <h1 className="mt-1 text-3xl font-extrabold">Listings</h1>
            <p className="mt-2 text-sm text-[#718078]">
              Discover items, manage your listings and share what you no longer need.
            </p>
          </div>

          <button
            onClick={() => switchTab("create")}
            className="rounded-xl bg-[#075C43] px-5 py-3 text-sm font-bold text-white hover:bg-[#064B37]"
          >
            + Create Listing
          </button>
        </header>

        {/* Messages */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            {success}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E0E8E2]">
          {[
            { id: "all", label: "All Listings" },
            { id: "mine", label: "My Listings" },
            { id: "create", label: "Create Listing" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => switchTab(item.id as Tab)}
              className={`border-b-2 px-5 py-3 text-sm font-bold transition ${
                tab === item.id
                  ? "border-[#075C43] text-[#075C43]"
                  : "border-transparent text-[#718078] hover:text-[#075C43]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* CREATE TAB */}
        {tab === "create" && (
          <section className="rounded-2xl border border-[#E5EAE7] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-7">
              <h2 className="text-xl font-extrabold">Create a Listing</h2>
              <p className="mt-1 text-sm text-[#718078]">
                Add details about your item and choose whether to sell or donate it.
              </p>
            </div>

            <form onSubmit={createListing} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-bold">Listing Type *</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "sale", label: "Sell Item", description: "Set a fair price." },
                    { value: "donation", label: "Donate Item", description: "Offer it for free." },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setListingType(item.value)}
                      className={`rounded-xl border p-4 text-left transition ${
                        listingType === item.value
                          ? "border-emerald-600 bg-emerald-50"
                          : "border-[#E5EAE7] hover:border-emerald-300"
                      }`}
                    >
                      <span className="block text-sm font-bold">{item.label}</span>
                      <span className="mt-1 block text-xs text-[#718078]">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Item Title *">
                  <input
                    required
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Wooden Study Table"
                    className="input"
                  />
                </Field>

                <Field label="Category *">
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input"
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Condition *">
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="input"
                  >
                    {CONDITIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </Field>

                {listingType === "sale" && (
                  <Field label="Price in PKR *">
                    <input
                      required
                      type="number"
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 5000"
                      className="input"
                    />
                  </Field>
                )}

                <Field label="City *">
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Karachi"
                    className="input"
                  />
                </Field>

                <Field label="Area">
                  <input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Gulshan-e-Iqbal"
                    className="input"
                  />
                </Field>
              </div>

              <Field label="Description *">
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the item's condition, age and any important details..."
                  className="input resize-y"
                />
              </Field>

              <Field label="Item Images (Maximum 5)">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => handleImageChange(e.target.files)}
                  className="block w-full rounded-xl border border-[#E5EAE7] p-3 text-sm"
                />

                <p className="mt-2 text-xs text-[#89958E]">
                  JPG, PNG or WebP. Maximum 5 MB per image.
                </p>

                {previews.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {previews.map((url, index) => (
                      <div key={url} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Preview ${index + 1}`}
                          className="aspect-square w-full rounded-xl object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Field>

              <div className="rounded-xl bg-[#F0F7F2] p-4 text-sm text-[#526158]">
                Your listing will be submitted for admin review before it appears in the public marketplace.
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => switchTab("all")}
                  className="rounded-xl border border-[#E5EAE7] px-5 py-3 text-sm font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#075C43] px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {saving ? "Submitting..." : "Submit Listing"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ALL / MY LISTINGS */}
        {tab !== "create" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">
                  {tab === "mine" ? "My Listings" : "Community Listings"}
                </h2>
                <p className="mt-1 text-sm text-[#718078]">
                  {tab === "mine"
                    ? "Manage the items you have shared."
                    : "Explore approved items shared by the community."}
                </p>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="h-11 w-full rounded-xl border border-[#E5EAE7] bg-white px-4 text-sm outline-none focus:border-emerald-600 sm:w-64"
              />
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse rounded-2xl bg-white p-5">
                    <div className="aspect-[4/3] rounded-xl bg-gray-100" />
                    <div className="mt-4 h-4 w-3/4 rounded bg-gray-100" />
                    <div className="mt-3 h-4 w-1/2 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl bg-white p-8 text-center">
                <p className="text-sm text-[#718078]">Listings could not be loaded.</p>
                <button
                  onClick={() => void loadListings()}
                  className="mt-3 font-bold text-emerald-700"
                >
                  Retry
                </button>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8E1DB] bg-white p-12 text-center">
                <div className="text-5xl">📦</div>
                <h3 className="mt-4 font-bold">
                  {tab === "mine" ? "No listings yet" : "No items found"}
                </h3>
                <p className="mt-2 text-sm text-[#718078]">
                  {tab === "mine"
                    ? "Create your first listing and give an item a second life."
                    : "Try another search or check back later."}
                </p>
                {tab === "mine" && (
                  <button
                    onClick={() => switchTab("create")}
                    className="mt-5 rounded-xl bg-[#075C43] px-5 py-3 text-sm font-bold text-white"
                  >
                    Create Listing
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredListings.map((item) => (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white shadow-sm"
                  >
                    <Link href={`/user/listings/${item.id}`}>
                      <div className="relative aspect-[4/3] bg-[#EDF2EE]">
                        {item.image_urls?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image_urls[0]}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-5xl">📦</div>
                        )}
                      </div>
                    </Link>

                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-[#17221D]">{item.title}</h3>
                        <StatusBadge status={item.status} />
                      </div>

                      <p className="text-lg font-extrabold text-[#075C43]">
                        {item.listing_type === "donation"
                          ? "FREE"
                          : `PKR ${Number(item.price ?? 0).toLocaleString("en-PK")}`}
                      </p>

                      <p className="text-xs text-[#89958E]">
                        {[item.area, item.city].filter(Boolean).join(", ")}
                      </p>

                      {tab === "mine" && (
                        editingId === item.id ? (
                          <div className="space-y-3 border-t border-[#E5EAE7] pt-3">
                            <input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="input"
                              placeholder="Title"
                            />
                            <textarea
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              className="input"
                              rows={3}
                              placeholder="Description"
                            />
                            {item.listing_type === "sale" && (
                              <input
                                type="number"
                                min="1"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="input"
                                placeholder="Price"
                              />
                            )}
                            <div className="flex gap-2">
                              <button
                                disabled={saving}
                                onClick={() => void saveEdit(item.id)}
                                className="flex-1 rounded-lg bg-[#075C43] py-2 text-xs font-bold text-white disabled:opacity-50"
                              >
                                {saving ? "Saving..." : "Save"}
                              </button>
                              <button
                                onClick={() => setEditingId("")}
                                className="rounded-lg border px-4 py-2 text-xs font-bold"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2 border-t border-[#E5EAE7] pt-3">
                            <button
                              onClick={() => startEdit(item)}
                              className="flex-1 rounded-lg border border-emerald-700 py-2 text-xs font-bold text-emerald-700"
                            >
                              Edit
                            </button>
                            <button
                              disabled={deleting === item.id}
                              onClick={() => void deleteListing(item.id)}
                              className="flex-1 rounded-lg border border-red-200 py-2 text-xs font-bold text-red-600 disabled:opacity-50"
                            >
                              {deleting === item.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        )
                      )}

                      {tab === "all" && (
                        <Link
                          href={`/user/listings/${item.id}`}
                          className="block rounded-lg bg-[#075C43] py-2.5 text-center text-xs font-bold text-white"
                        >
                          View Listing
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-[#17221D]">
        {label}
      </label>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    approved: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-700",
    sold: "bg-blue-100 text-blue-700",
    donated: "bg-purple-100 text-purple-700",
  };

  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${styles[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}
