"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin, useAdminQuery } from "../session";
import { useApiData } from "@/shared/hooks/useApiData";
import {
  Button,
  Card,
  ConfirmDialog,
  Field,
  ListState,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Table,
  Tabs,
  Thumb,
  formatMoney,
  inputClass,
  queryString,
  td,
  useAction,
  useDebounced,
} from "../ui";
import { StockBadge } from "./OrderBadges";
import type { AdminProduct, StockStatus } from "../types";

type Filter = StockStatus | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "in", label: "In stock" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
];

interface Category {
  id: string;
  name: string;
}

export default function ProductsTab() {
  const { request, refreshOverview } = useAdmin();
  const { busy, run } = useAction();
  const categories = useApiData<Category[]>("/categories", []);
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const q = useDebounced(search.trim());

  const products = useAdminQuery<AdminProduct[]>(
    `/products${queryString({ stock: filter === "all" ? "" : filter, category, q, page, limit: 12 })}`
  );

  const saved = () => {
    products.reload();
    refreshOverview();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products"
        subtitle="Prices, stock and what shows up in the shop."
        actions={
          <Button variant="primary" onClick={() => setEditing("new")}>
            <Plus className="h-3.5 w-3.5" /> Add product
          </Button>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Filter by stock" options={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => { setCategory(event.target.value); setPage(1); }}
            className={`${inputClass} sm:w-44`}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, brand or SKU" />
        </div>
      </div>

      <Card>
        <ListState
          loading={products.loading}
          error={products.error}
          hasData={products.data !== undefined}
          isEmpty={products.data?.length === 0}
          emptyMessage="No products match these filters."
          onRetry={products.reload}
        >
          <Table head={["Product", "Category", "Price", "Stock", "Status", ""]}>
            {products.data?.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <Thumb src={product.image} alt="" />
                    <div className="min-w-0">
                      <div className="max-w-[260px] truncate font-bold text-slate-900">{product.name}</div>
                      <div className="text-[11px] font-medium text-slate-500">{product.sku}</div>
                    </div>
                  </div>
                </td>
                <td className={td}>{product.category}</td>
                <td className={`${td} font-bold`}>{formatMoney(product.price)}</td>
                <td className={`${td} font-bold`}>{product.stock}</td>
                <td className={td}><StockBadge status={product.stockStatus} /></td>
                <td className={`${td} whitespace-nowrap text-right`}>
                  <Button variant="ghost" onClick={() => setEditing(product)}>Edit</Button>
                  <Button variant="ghost" className="text-rose-600" onClick={() => setDeleting(product)}>Delete</Button>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination meta={products.meta} onPage={setPage} />
        </ListState>
      </Card>

      {editing && (
        <ProductModal
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            saved();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="It disappears from the shop right away. Past orders keep their copy of the item."
          confirmLabel="Delete product"
          loading={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            const ok = await run(() => request(`/products/${deleting.id}`, { method: "DELETE" }), "Product deleted");
            if (ok) {
              setDeleting(null);
              saved();
            }
          }}
        />
      )}
    </div>
  );
}

interface FormState {
  name: string;
  sku: string;
  category: string;
  price: string;
  originalPrice: string;
  stock: string;
  image: string;
  brand: string;
  badge: string;
  description: string;
  isFeatured: boolean;
  isBestSeller: boolean;
}

const toForm = (product: AdminProduct | null, firstCategory: string): FormState => ({
  name: product?.name ?? "",
  sku: product?.sku ?? "",
  category: product?.category ?? firstCategory,
  price: product ? String(product.price) : "",
  originalPrice: product?.originalPrice ? String(product.originalPrice) : "",
  stock: product ? String(product.stock) : "0",
  image: product?.image ?? "",
  brand: product?.brand ?? "",
  badge: product?.badge ?? "",
  description: product?.description ?? "",
  isFeatured: product?.isFeatured ?? false,
  isBestSeller: product?.isBestSeller ?? false,
});

function ProductModal({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: AdminProduct | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { request } = useAdmin();
  const { busy, run } = useAction();
  const [form, setForm] = useState(() => toForm(product, categories[0]?.name ?? ""));
  const [error, setError] = useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const body = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim(),
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      // Empty optional fields are left out; the server fills in or keeps the old value.
      ...(form.sku.trim() && { sku: form.sku.trim() }),
      ...(form.originalPrice && { originalPrice: Number(form.originalPrice) }),
      ...(form.brand.trim() && { brand: form.brand.trim() }),
      ...(form.badge.trim() && { badge: form.badge.trim() }),
      ...(form.description.trim() && { description: form.description.trim() }),
    };
    try {
      await request(product ? `/products/${product.id}` : "/products", {
        method: product ? "PATCH" : "POST",
        body,
      });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Modal
      title={product ? "Edit product" : "Add product"}
      onClose={onClose}
      wide
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="product-form" variant="primary" loading={busy}>
            {product ? "Save changes" : "Add product"}
          </Button>
        </>
      }
    >
      <form
        id="product-form"
        onSubmit={(event) => void run(() => submit(event))}
        className="grid gap-3 sm:grid-cols-2"
      >
        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 sm:col-span-2">
            {error}
          </p>
        )}
        <div className="sm:col-span-2">
          <Field label="Name">
            <input required maxLength={150} autoFocus value={form.name} onChange={(e) => set("name", e.target.value)} className={inputClass} />
          </Field>
        </div>
        <Field label="Category">
          <select required value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="SKU" hint={product ? undefined : "Leave empty to generate one"}>
          <input maxLength={40} value={form.sku} onChange={(e) => set("sku", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Price (USD)">
          <input required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Old price (optional)" hint="Shown crossed out">
          <input type="number" min="0.01" step="0.01" value={form.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Units in stock">
          <input required type="number" min="0" max="1000000" step="1" value={form.stock} onChange={(e) => set("stock", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Brand (optional)">
          <input maxLength={80} value={form.brand} onChange={(e) => set("brand", e.target.value)} className={inputClass} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Image address" hint="Must start with https://">
            <input required type="url" pattern="https://.*" value={form.image} onChange={(e) => set("image", e.target.value)} className={inputClass} />
          </Field>
        </div>
        <Field label="Badge (optional)" hint='For example "New" or "-20%"'>
          <input maxLength={50} value={form.badge} onChange={(e) => set("badge", e.target.value)} className={inputClass} />
        </Field>
        <div className="flex items-end gap-4 pb-2 text-xs font-bold text-slate-700">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> Featured
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={form.isBestSeller} onChange={(e) => set("isBestSeller", e.target.checked)} /> Best seller
          </label>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description (optional)">
            <textarea rows={3} maxLength={1000} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClass} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
