"use client";
import { useEffect, useState } from "react";
import { Building2, Plus, MapPin, DollarSign, Home } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Property } from "@/lib/types";

const PROPERTY_TYPES = ["primary_residence", "vacation_home", "rental", "commercial", "land"];

function formatCurrency(n?: number) {
  if (!n) return "—";
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${n.toLocaleString()}`;
}

function PropertyForm({ initial, onSave, onClose }: {
  initial?: Partial<Property>;
  onSave: (data: Partial<Property>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    type: initial?.type || "primary_residence",
    address: initial?.address || "",
    city: initial?.city || "",
    state: initial?.state || "",
    country: initial?.country || "USA",
    purchasePrice: initial?.purchasePrice?.toString() || "",
    currentValue: initial?.currentValue?.toString() || "",
    squareFootage: initial?.squareFootage?.toString() || "",
    bedrooms: initial?.bedrooms?.toString() || "",
    bathrooms: initial?.bathrooms?.toString() || "",
    yearBuilt: initial?.yearBuilt?.toString() || "",
    purchaseDate: initial?.purchaseDate || "",
    insuranceProvider: initial?.insuranceProvider || "",
    insurancePolicyNumber: initial?.insurancePolicyNumber || "",
    insuranceExpiry: initial?.insuranceExpiry || "",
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
      squareFootage: form.squareFootage ? parseFloat(form.squareFootage) : undefined,
      bedrooms: form.bedrooms ? parseInt(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? parseFloat(form.bathrooms) : undefined,
      yearBuilt: form.yearBuilt ? parseInt(form.yearBuilt) : undefined,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Property name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="e.g. Main Residence" />
        </div>
        <Select label="Property type *" value={form.type} onChange={e => setForm({...form, type: e.target.value as Property["type"]})}>
          {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
        </Select>
        <Input label="Year built" type="number" value={form.yearBuilt} onChange={e => setForm({...form, yearBuilt: e.target.value})} placeholder="2005" />
        <div className="col-span-2">
          <Input label="Street address *" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required placeholder="123 Main St" />
        </div>
        <Input label="City *" value={form.city} onChange={e => setForm({...form, city: e.target.value})} required />
        <Input label="State *" value={form.state} onChange={e => setForm({...form, state: e.target.value})} required />
        <Input label="Country" value={form.country} onChange={e => setForm({...form, country: e.target.value})} />
        <Input label="Sq footage" type="number" value={form.squareFootage} onChange={e => setForm({...form, squareFootage: e.target.value})} />
        <Input label="Bedrooms" type="number" value={form.bedrooms} onChange={e => setForm({...form, bedrooms: e.target.value})} />
        <Input label="Bathrooms" type="number" step="0.5" value={form.bathrooms} onChange={e => setForm({...form, bathrooms: e.target.value})} />
        <Input label="Purchase price ($)" type="number" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: e.target.value})} />
        <Input label="Current value ($)" type="number" value={form.currentValue} onChange={e => setForm({...form, currentValue: e.target.value})} />
        <Input label="Purchase date" type="date" value={form.purchaseDate} onChange={e => setForm({...form, purchaseDate: e.target.value})} />
        <Input label="Insurance provider" value={form.insuranceProvider} onChange={e => setForm({...form, insuranceProvider: e.target.value})} />
        <Input label="Policy number" value={form.insurancePolicyNumber} onChange={e => setForm({...form, insurancePolicyNumber: e.target.value})} />
        <Input label="Insurance expiry" type="date" value={form.insuranceExpiry} onChange={e => setForm({...form, insuranceExpiry: e.target.value})} />
        <div className="col-span-2">
          <Textarea label="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save property"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);

  async function load() {
    const res = await fetch("/api/properties");
    if (res.ok) setProperties(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<Property>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/properties/${editing.id}` : "/api/properties";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this property? This cannot be undone.")) return;
    await fetch(`/api/properties/${id}`, { method: "DELETE" });
    load();
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="Properties"
        description="Manage your real estate portfolio"
        icon={Building2}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add property
          </Button>
        }
      />

      {properties.length === 0 ? (
        <Card className="py-16 text-center">
          <Building2 className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No properties yet. Add your first property to get started.</p>
          <Button onClick={() => setShowModal(true)} className="mt-4" size="sm">Add property</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {properties.map((p) => (
            <Card key={p.id} hover onClick={() => { setEditing(p); setShowModal(true); }}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-stone-900 text-lg">{p.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-stone-500 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{p.city}, {p.state}</span>
                    </div>
                  </div>
                  <Badge variant="default">{p.type.replace(/_/g, " ")}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm border-t border-stone-100 pt-3">
                  {p.currentValue && (
                    <div>
                      <p className="text-xs text-stone-400">Current value</p>
                      <p className="font-semibold text-stone-800 flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" />{formatCurrency(p.currentValue)}
                      </p>
                    </div>
                  )}
                  {p.squareFootage && (
                    <div>
                      <p className="text-xs text-stone-400">Size</p>
                      <p className="font-semibold text-stone-800 flex items-center gap-1">
                        <Home className="h-3.5 w-3.5" />{p.squareFootage.toLocaleString()} sq ft
                      </p>
                    </div>
                  )}
                  {p.bedrooms && (
                    <div>
                      <p className="text-xs text-stone-400">Bedrooms</p>
                      <p className="font-semibold text-stone-800">{p.bedrooms} bed</p>
                    </div>
                  )}
                  {p.bathrooms && (
                    <div>
                      <p className="text-xs text-stone-400">Bathrooms</p>
                      <p className="font-semibold text-stone-800">{p.bathrooms} bath</p>
                    </div>
                  )}
                </div>

                {p.insuranceExpiry && (
                  <div className="mt-3 pt-3 border-t border-stone-100 text-xs text-stone-400">
                    Insurance expires: {p.insuranceExpiry}
                  </div>
                )}

                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                  className="mt-3 text-xs text-red-400 hover:text-red-600 transition-colors"
                >
                  Delete property
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditing(null); }}
        title={editing ? "Edit property" : "Add property"}
        size="xl"
      >
        <PropertyForm
          initial={editing || undefined}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditing(null); }}
        />
      </Modal>
    </div>
  );
}
