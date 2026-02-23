"use client";
import { useEffect, useState } from "react";
import { Package, Plus, Car, Palette, Gem, Tv, Archive } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Asset, Property } from "@/lib/types";

const CATEGORIES = ["vehicle", "art", "jewelry", "furniture", "electronics", "collectible", "other"];
const CONDITIONS = ["excellent", "good", "fair", "poor"];
const categoryIcons: Record<string, React.ElementType> = {
  vehicle: Car, art: Palette, jewelry: Gem, electronics: Tv, default: Archive,
};

function AssetForm({ initial, properties, onSave, onClose }: {
  initial?: Partial<Asset>; properties: Property[];
  onSave: (d: Partial<Asset>) => Promise<void>; onClose: () => void;
}) {
  const [form, setForm] = useState({
    propertyId: initial?.propertyId || "",
    name: initial?.name || "",
    category: initial?.category || "other",
    description: initial?.description || "",
    brand: initial?.brand || "",
    model: initial?.model || "",
    serialNumber: initial?.serialNumber || "",
    purchasePrice: initial?.purchasePrice?.toString() || "",
    currentValue: initial?.currentValue?.toString() || "",
    purchaseDate: initial?.purchaseDate || "",
    condition: initial?.condition || "good",
    location: initial?.location || "",
    insuranceProvider: initial?.insuranceProvider || "",
    insurancePolicyNumber: initial?.insurancePolicyNumber || "",
    warrantyExpiry: initial?.warrantyExpiry || "",
    notes: initial?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      purchasePrice: form.purchasePrice ? parseFloat(form.purchasePrice) : undefined,
      currentValue: form.currentValue ? parseFloat(form.currentValue) : undefined,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Asset name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        </div>
        <Select label="Category *" value={form.category} onChange={e => setForm({...form, category: e.target.value as Asset["category"]})}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select label="Condition *" value={form.condition} onChange={e => setForm({...form, condition: e.target.value as Asset["condition"]})}>
          {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select label="Property" value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value})}>
          <option value="">No property</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Input label="Location/Room" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Master bedroom" />
        <Input label="Brand" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} />
        <Input label="Model" value={form.model} onChange={e => setForm({...form, model: e.target.value})} />
        <Input label="Serial number" value={form.serialNumber} onChange={e => setForm({...form, serialNumber: e.target.value})} />
        <Input label="Purchase price ($)" type="number" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: e.target.value})} />
        <Input label="Current value ($)" type="number" value={form.currentValue} onChange={e => setForm({...form, currentValue: e.target.value})} />
        <Input label="Purchase date" type="date" value={form.purchaseDate} onChange={e => setForm({...form, purchaseDate: e.target.value})} />
        <Input label="Insurance provider" value={form.insuranceProvider} onChange={e => setForm({...form, insuranceProvider: e.target.value})} />
        <Input label="Policy number" value={form.insurancePolicyNumber} onChange={e => setForm({...form, insurancePolicyNumber: e.target.value})} />
        <Input label="Warranty expiry" type="date" value={form.warrantyExpiry} onChange={e => setForm({...form, warrantyExpiry: e.target.value})} />
        <div className="col-span-2">
          <Textarea label="Description / Notes" value={form.description || form.notes} onChange={e => setForm({...form, description: e.target.value, notes: e.target.value})} rows={3} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save asset"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Asset | null>(null);
  const [filterCategory, setFilterCategory] = useState("all");

  async function load() {
    const [ar, pr] = await Promise.all([fetch("/api/assets"), fetch("/api/properties")]);
    if (ar.ok) setAssets(await ar.json());
    if (pr.ok) setProperties(await pr.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<Asset>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/assets/${editing.id}` : "/api/assets";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this asset?")) return;
    await fetch(`/api/assets/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = filterCategory === "all" ? assets : assets.filter(a => a.category === filterCategory);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="Assets"
        description="Track vehicles, art, jewelry and all valuables"
        icon={Package}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add asset
          </Button>
        }
      />

      {/* Category filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", ...CATEGORIES].map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterCategory === cat
                ? "bg-stone-800 text-white"
                : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            {cat === "all" ? "All" : cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <Package className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No assets found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((asset) => {
            const Icon = categoryIcons[asset.category] || categoryIcons.default;
            return (
              <Card key={asset.id} hover onClick={() => { setEditing(asset); setShowModal(true); }}>
                <div className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-amber-50 rounded-lg">
                      <Icon className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-stone-900 truncate">{asset.name}</h3>
                      <p className="text-xs text-stone-400">{asset.brand} {asset.model}</p>
                    </div>
                    <Badge variant={statusBadgeVariant(asset.condition)}>{asset.condition}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {asset.currentValue && (
                      <div>
                        <p className="text-xs text-stone-400">Value</p>
                        <p className="font-medium">${asset.currentValue.toLocaleString()}</p>
                      </div>
                    )}
                    {asset.location && (
                      <div>
                        <p className="text-xs text-stone-400">Location</p>
                        <p className="font-medium truncate">{asset.location}</p>
                      </div>
                    )}
                    {asset.propertyName && (
                      <div className="col-span-2">
                        <p className="text-xs text-stone-400">Property</p>
                        <p className="font-medium text-stone-700">{asset.propertyName}</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(asset.id); }}
                    className="mt-3 text-xs text-red-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "Edit asset" : "Add asset"} size="xl">
        <AssetForm initial={editing || undefined} properties={properties} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}
