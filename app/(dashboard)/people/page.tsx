"use client";
import { useEffect, useState } from "react";
import { Users, Plus, Phone, Mail, Star, Building2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Person, Property } from "@/lib/types";

function PersonForm({ initial, properties, onSave, onClose }: {
  initial?: Partial<Person>; properties: Property[];
  onSave: (d: Partial<Person>) => Promise<void>; onClose: () => void;
}) {
  const [form, setForm] = useState({
    type: initial?.type || "staff",
    name: initial?.name || "",
    role: initial?.role || "",
    email: initial?.email || "",
    phone: initial?.phone || "",
    company: initial?.company || "",
    specialty: initial?.specialty || "",
    hourlyRate: initial?.hourlyRate?.toString() || "",
    rating: initial?.rating?.toString() || "",
    contractStart: initial?.contractStart || "",
    contractEnd: initial?.contractEnd || "",
    isActive: initial?.isActive !== false,
    propertyIds: initial?.propertyIds || [] as string[],
    notes: initial?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  function toggleProperty(id: string) {
    setForm(f => ({
      ...f,
      propertyIds: f.propertyIds.includes(id)
        ? f.propertyIds.filter(p => p !== id)
        : [...f.propertyIds, id],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      hourlyRate: form.hourlyRate ? parseFloat(form.hourlyRate) : undefined,
      rating: form.rating ? parseFloat(form.rating) : undefined,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Select label="Type *" value={form.type} onChange={e => setForm({...form, type: e.target.value as Person["type"]})}>
          <option value="staff">Staff</option>
          <option value="vendor">Vendor</option>
        </Select>
        <Select label="Status" value={form.isActive ? "active" : "inactive"} onChange={e => setForm({...form, isActive: e.target.value === "active"})}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Input label="Full name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        <Input label="Role / Title *" value={form.role} onChange={e => setForm({...form, role: e.target.value})} required placeholder="e.g. Housekeeper" />
        <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        <Input label="Phone" type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
        <Input label="Company" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
        <Input label="Specialty" value={form.specialty} onChange={e => setForm({...form, specialty: e.target.value})} placeholder="e.g. Electrical" />
        <Input label="Hourly rate ($)" type="number" value={form.hourlyRate} onChange={e => setForm({...form, hourlyRate: e.target.value})} />
        <Input label="Rating (1-5)" type="number" min="1" max="5" step="0.1" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})} />
        <Input label="Contract start" type="date" value={form.contractStart} onChange={e => setForm({...form, contractStart: e.target.value})} />
        <Input label="Contract end" type="date" value={form.contractEnd} onChange={e => setForm({...form, contractEnd: e.target.value})} />

        {properties.length > 0 && (
          <div className="col-span-2">
            <label className="block text-sm font-medium text-stone-700 mb-2">Associated properties</label>
            <div className="flex flex-wrap gap-2">
              {properties.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProperty(p.id)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    form.propertyIds.includes(p.id)
                      ? "bg-stone-800 text-white border-stone-800"
                      : "bg-white text-stone-600 border-stone-300"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="col-span-2">
          <Textarea label="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [filterType, setFilterType] = useState<"all" | "staff" | "vendor">("all");

  async function load() {
    const [pr, pp] = await Promise.all([fetch("/api/people"), fetch("/api/properties")]);
    if (pr.ok) setPeople(await pr.json());
    if (pp.ok) setProperties(await pp.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<Person>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/people/${editing.id}` : "/api/people";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this person?")) return;
    await fetch(`/api/people/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = filterType === "all" ? people : people.filter(p => p.type === filterType);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="People"
        description="Staff, vendors and service providers"
        icon={Users}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add person
          </Button>
        }
      />

      <div className="flex gap-2 mb-6">
        {(["all", "staff", "vendor"] as const).map(t => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterType === t ? "bg-stone-800 text-white" : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <Users className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No people found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((person) => (
            <Card key={person.id} hover onClick={() => { setEditing(person); setShowModal(true); }}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-stone-900">{person.name}</h3>
                      {!person.isActive && <Badge variant="default">Inactive</Badge>}
                    </div>
                    <p className="text-sm text-stone-500">{person.role}</p>
                    {person.company && <p className="text-xs text-stone-400">{person.company}</p>}
                  </div>
                  <Badge variant={person.type === "staff" ? "purple" : "info"}>{person.type}</Badge>
                </div>

                <div className="space-y-1.5 text-sm">
                  {person.email && (
                    <div className="flex items-center gap-2 text-stone-600">
                      <Mail className="h-3.5 w-3.5 text-stone-400" />
                      <span className="truncate">{person.email}</span>
                    </div>
                  )}
                  {person.phone && (
                    <div className="flex items-center gap-2 text-stone-600">
                      <Phone className="h-3.5 w-3.5 text-stone-400" />
                      <span>{person.phone}</span>
                    </div>
                  )}
                  {person.rating && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span className="text-stone-700 text-xs">{person.rating}/5</span>
                    </div>
                  )}
                  {person.propertyNames && person.propertyNames.length > 0 && (
                    <div className="flex items-start gap-1.5 text-stone-500 text-xs pt-1">
                      <Building2 className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                      <span>{person.propertyNames.join(", ")}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(person.id); }}
                  className="mt-3 text-xs text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "Edit person" : "Add person"} size="lg">
        <PersonForm initial={editing || undefined} properties={properties} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}
