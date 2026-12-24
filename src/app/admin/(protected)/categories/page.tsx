
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  created_at: string;
};

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  is_active: boolean;
};

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  icon: "📦",
  is_active: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);

  const supabase = useMemo(() => createClient(), []);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,description,icon,is_active,created_at")
        .order("name", { ascending: true });

      if (error) throw error;

      setCategories((data ?? []) as Category[]);
    } catch (err) {
      console.error("Categories loading error:", err);
      setError(
        err instanceof Error ? err.message : "Could not load categories."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        [category.name, category.slug, category.description]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && category.is_active) ||
        (filter === "inactive" && !category.is_active);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const stats = [
    { label: "Total Categories", value: categories.length },
    {
      label: "Active Categories",
      value: categories.filter((c) => c.is_active).length,
    },
    {
      label: "Inactive Categories",
      value: categories.filter((c) => !c.is_active).length,
    },
  ];

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function openCreateModal() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(category: Category) {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      icon: category.icon ?? "📦",
      is_active: category.is_active,
    });
    setError("");
    setModalOpen(true);
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const slug = generateSlug(form.slug || name);

    if (!name || !slug) {
      setError("Category name and valid slug are required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editing) {
        const { data, error } = await supabase
          .from("categories")
          .update({
            name,
            slug,
            description: form.description.trim() || null,
            icon: form.icon.trim() || null,
            is_active: form.is_active,
          })
          .eq("id", editing.id)
          .select("id,name,slug,description,icon,is_active,created_at")
          .single();

        if (error) throw error;

        const updated = data as Category;

        setCategories((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item
          )
        );
      } else {
        const { data, error } = await supabase
          .from("categories")
          .insert({
            name,
            slug,
            description: form.description.trim() || null,
            icon: form.icon.trim() || null,
            is_active: form.is_active,
          })
          .select("id,name,slug,description,icon,is_active,created_at")
          .single();

        if (error) throw error;

        setCategories((current) => [...current, data as Category]);
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditing(null);
    } catch (err) {
      console.error("Category save error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not save category. Check whether its slug already exists."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCategory(category: Category) {
    setError("");

    const { data, error } = await supabase
      .from("categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id)
      .select("id,name,slug,description,icon,is_active,created_at")
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    const updated = data as Category;

    setCategories((current) =>
      current.map((item) =>
        item.id === updated.id ? updated : item
      )
    );
  }

  async function deleteCategory(category: Category) {
    const confirmed = window.confirm(
      `Delete "${category.name}" category? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (error) {
      setError(
        error.message.includes("foreign key")
          ? "This category is being used by listings. Deactivate it instead."
          : error.message
      );
      return;
    }

    setCategories((current) =>
      current.filter((item) => item.id !== category.id)
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Marketplace Management
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Categories
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize the products and listings available on ReUse.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          + Add Category
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E5ECE7] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "…" : stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Search */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category name or slug..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Categories</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filteredCategories.length} of {categories.length} categories
        </p>
      </section>

      {/* Category grid */}
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-400">
          Loading categories...
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-3xl">📦</p>
          <h3 className="mt-3 font-semibold text-gray-800">
            No categories found
          </h3>
          <p className="mt-1 text-sm text-gray-400">
            Add your first marketplace category.
          </p>
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCategories.map((category) => (
            <article
              key={category.id}
              className="rounded-2xl border border-[#E5ECE7] bg-white p-5 transition hover:border-emerald-200 hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                  {category.icon || "📦"}
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    category.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {category.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold text-gray-900">
                {category.name}
              </h3>

              <p className="mt-1 text-xs font-medium text-gray-400">
                /{category.slug}
              </p>

              <p className="mt-3 min-h-10 text-sm leading-5 text-gray-500">
                {category.description || "No description provided."}
              </p>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => openEditModal(category)}
                  className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                >
                  Edit
                </button>

                <button
                  onClick={() => void toggleCategory(category)}
                  className="flex-1 rounded-lg bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                >
                  {category.is_active ? "Deactivate" : "Activate"}
                </button>

                <button
                  onClick={() => void deleteCategory(category)}
                  className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            onSubmit={saveCategory}
            className="max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Marketplace Setup
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {editing ? "Edit Category" : "Create Category"}
                </h2>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category Name *
              </label>
              <input
                required
                maxLength={60}
                value={form.name}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    name: e.target.value,
                    slug: generateSlug(e.target.value),
                  }))
                }
                placeholder="e.g. Electronics"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                URL Slug *
              </label>
              <input
                required
                maxLength={80}
                value={form.slug}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    slug: e.target.value,
                  }))
                }
                placeholder="electronics"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
              <p className="mt-1 text-xs text-gray-400">
                Used in category URLs. Only letters, numbers and hyphens.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Icon / Emoji
              </label>
              <input
                value={form.icon}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    icon: e.target.value,
                  }))
                }
                maxLength={12}
                placeholder="📦"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-2xl outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={form.description}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe the products in this category..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <label className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    is_active: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-emerald-700"
              />
              <span className="text-sm font-semibold text-gray-700">
                Make this category active
              </span>
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
