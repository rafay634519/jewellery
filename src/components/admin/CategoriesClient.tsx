"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  requiresSizes: boolean;
  sizeLabel: string;
  sizeOptionsHint: string | null;
  sortOrder: number;
  isActive: boolean;
  _count: { products: number };
}

export function CategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const { toast } = useToast();
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [requiresSizes, setRequiresSizes] = useState(false);
  const [sizeLabel, setSizeLabel] = useState("Size");
  const [sizeOptionsHint, setSizeOptionsHint] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl("");
    setRequiresSizes(false);
    setSizeLabel("Size");
    setSizeOptionsHint("");
    setSortOrder("0");
    setIsActive(true);
  }

  function startEdit(cat: CategoryRow) {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setImageUrl(cat.imageUrl || "");
    setRequiresSizes(cat.requiresSizes);
    setSizeLabel(cat.sizeLabel || "Size");
    setSizeOptionsHint(cat.sizeOptionsHint || "");
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
  }

  async function refreshList() {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    if (data.categories) setCategories(data.categories);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || undefined,
          description,
          imageUrl,
          requiresSizes,
          sizeLabel: sizeLabel || "Size",
          sizeOptionsHint,
          sortOrder: Number(sortOrder || 0),
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save category");

      toast({ title: editingId ? "Category updated" : "Category created" });
      resetForm();
      await refreshList();
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, catName: string) {
    if (!confirm(`Delete category "${catName}"?`)) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Cannot delete", description: data.error, variant: "error" });
      return;
    }
    toast({ title: "Category deleted" });
    await refreshList();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="p-6 h-fit">
        <h2 className="font-serif text-xl mb-4">
          {editingId ? "Edit Category" : "Add New Category"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Category Name *</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Necklaces"
            />
          </div>
          <div>
            <Label>Slug (optional)</Label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="necklaces"
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <Label>Cover Image URL</Label>
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          {/* Dynamic Size Requirement Toggle */}
          <div className="p-3.5 rounded-sm border border-[#c6a15b]/50 bg-[#fcf9f3] space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={requiresSizes}
                onChange={(e) => setRequiresSizes(e.target.checked)}
                className="accent-[#0d0c0b] w-4 h-4"
              />
              <Sparkles className="w-4 h-4 text-[#c6a15b]" />
              Requires Size Selection
            </label>
            <p className="text-[11px] text-[#6e655a]">
              When enabled (like Rings or Bangles), the dynamic size chip field appears automatically in the Product Editor and customers must pick a size before adding to cart.
            </p>
            {requiresSizes && (
              <div className="space-y-2 pt-1">
                <div>
                  <Label>Size Field Label</Label>
                  <Input
                    value={sizeLabel}
                    onChange={(e) => setSizeLabel(e.target.value)}
                    placeholder="e.g. Ring Size or Bangle Size"
                  />
                </div>
                <div>
                  <Label>Size Input Hint</Label>
                  <Input
                    value={sizeOptionsHint}
                    onChange={(e) => setSizeOptionsHint(e.target.value)}
                    placeholder="e.g. 6, 7, 8, 9"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Sort Order</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#0d0c0b] w-4 h-4"
                />
                Active
              </label>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="gold" disabled={saving} className="flex-1">
              <Plus className="w-4 h-4" />
              {saving ? "Saving..." : editingId ? "Update" : "Create Category"}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="lg:col-span-2 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f6f1e7] text-xs uppercase tracking-wider border-b border-[#e5dac4]">
              <tr>
                <th className="p-3 text-left">Category</th>
                <th className="p-3 text-left">Dynamic Sizing</th>
                <th className="p-3 text-left">Products</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe7d8]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#fcfaf5]">
                  <td className="p-3">
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-xs text-[#6e655a]">/{cat.slug}</p>
                  </td>
                  <td className="p-3">
                    {cat.requiresSizes ? (
                      <Badge variant="gold">Required ({cat.sizeLabel})</Badge>
                    ) : (
                      <Badge variant="outline">Hidden / None</Badge>
                    )}
                  </td>
                  <td className="p-3">{cat._count.products}</td>
                  <td className="p-3">
                    <Badge variant={cat.isActive ? "success" : "danger"}>
                      {cat.isActive ? "Active" : "Hidden"}
                    </Badge>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => startEdit(cat)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(cat.id, cat.name)}
                    >
                      <Trash2 className="w-4 h-4 text-red-700" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
