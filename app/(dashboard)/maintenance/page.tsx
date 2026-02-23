"use client";
import { useEffect, useState } from "react";
import { Wrench, Plus, CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { MaintenanceTask, Property, Asset, Person } from "@/lib/types";

const CATEGORIES = ["HVAC", "Plumbing", "Electrical", "Landscaping", "Cleaning", "Pest control", "Pool", "Security", "Appliances", "Structural", "Other"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const STATUSES = ["scheduled", "in_progress", "completed", "cancelled", "overdue"];
const FREQUENCIES = ["once", "weekly", "monthly", "quarterly", "annually"];

function MaintenanceForm({ initial, properties, assets, vendors, onSave, onClose }: {
  initial?: Partial<MaintenanceTask>; properties: Property[]; assets: Asset[]; vendors: Person[];
  onSave: (d: Partial<MaintenanceTask>) => Promise<void>; onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    category: initial?.category || "Other",
    description: initial?.description || "",
    propertyId: initial?.propertyId || "",
    assetId: initial?.assetId || "",
    vendorId: initial?.vendorId || "",
    status: initial?.status || "scheduled",
    priority: initial?.priority || "medium",
    frequency: initial?.frequency || "once",
    scheduledDate: initial?.scheduledDate || "",
    completedDate: initial?.completedDate || "",
    estimatedCost: initial?.estimatedCost?.toString() || "",
    actualCost: initial?.actualCost?.toString() || "",
    notes: initial?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      estimatedCost: form.estimatedCost ? parseFloat(form.estimatedCost) : undefined,
      actualCost: form.actualCost ? parseFloat(form.actualCost) : undefined,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Title *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
        </div>
        <Select label="Category *" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select label="Priority *" value={form.priority} onChange={e => setForm({...form, priority: e.target.value as MaintenanceTask["priority"]})}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
        <Select label="Status *" value={form.status} onChange={e => setForm({...form, status: e.target.value as MaintenanceTask["status"]})}>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </Select>
        <Select label="Frequency *" value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value as MaintenanceTask["frequency"]})}>
          {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
        </Select>
        <Input label="Scheduled date *" type="date" value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})} required />
        <Input label="Completed date" type="date" value={form.completedDate} onChange={e => setForm({...form, completedDate: e.target.value})} />
        <Select label="Property" value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value})}>
          <option value="">No property</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Asset" value={form.assetId} onChange={e => setForm({...form, assetId: e.target.value})}>
          <option value="">No asset</option>
          {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        <Select label="Assigned vendor" value={form.vendorId} onChange={e => setForm({...form, vendorId: e.target.value})}>
          <option value="">No vendor</option>
          {vendors.map(v => <option key={v.id} value={v.id}>{v.name} ({v.role})</option>)}
        </Select>
        <Input label="Est. cost ($)" type="number" value={form.estimatedCost} onChange={e => setForm({...form, estimatedCost: e.target.value})} />
        <div className="col-span-2">
          <Input label="Actual cost ($)" type="number" value={form.actualCost} onChange={e => setForm({...form, actualCost: e.target.value})} />
        </div>
        <div className="col-span-2">
          <Textarea label="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save task"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [vendors, setVendors] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<MaintenanceTask | null>(null);
  const [filterStatus, setFilterStatus] = useState("active");

  async function load() {
    const [tr, pr, ar, vr] = await Promise.all([
      fetch("/api/maintenance"), fetch("/api/properties"),
      fetch("/api/assets"), fetch("/api/people?type=vendor"),
    ]);
    if (tr.ok) setTasks(await tr.json());
    if (pr.ok) setProperties(await pr.json());
    if (ar.ok) setAssets(await ar.json());
    if (vr.ok) setVendors(await vr.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<MaintenanceTask>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/maintenance/${editing.id}` : "/api/maintenance";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this task?")) return;
    await fetch(`/api/maintenance/${id}`, { method: "DELETE" });
    load();
  }

  async function markComplete(task: MaintenanceTask) {
    await fetch(`/api/maintenance/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, status: "completed", completedDate: new Date().toISOString().slice(0, 10) }),
    });
    load();
  }

  const filtered = filterStatus === "active"
    ? tasks.filter(t => ["scheduled", "in_progress", "overdue"].includes(t.status))
    : filterStatus === "all" ? tasks
    : tasks.filter(t => t.status === filterStatus);

  const priorityOrder: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Schedule and track all maintenance tasks"
        icon={Wrench}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add task
          </Button>
        }
      />

      <div className="flex gap-2 mb-6">
        {[["active", "Active"], ["all", "All"], ["completed", "Completed"], ["cancelled", "Cancelled"]].map(([v, l]) => (
          <button key={v} onClick={() => setFilterStatus(v)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterStatus === v ? "bg-stone-800 text-white" : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50"
            }`}>
            {l}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <Wrench className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No maintenance tasks found.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {[...filtered].sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3)).map((task) => (
            <Card key={task.id} hover onClick={() => { setEditing(task); setShowModal(true); }}>
              <div className="p-4 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <h3 className="font-semibold text-stone-900">{task.title}</h3>
                    <Badge variant={statusBadgeVariant(task.priority)}>{task.priority}</Badge>
                    <Badge variant={statusBadgeVariant(task.status)}>{task.status.replace("_", " ")}</Badge>
                  </div>
                  <div className="flex gap-4 mt-1.5 text-sm text-stone-500 flex-wrap">
                    <span>{task.category}</span>
                    {task.propertyName && <span>📍 {task.propertyName}</span>}
                    {task.vendorName && <span>👷 {task.vendorName}</span>}
                    <span className="flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" /> {task.scheduledDate}
                    </span>
                    {task.estimatedCost && <span>${task.estimatedCost.toLocaleString()} est.</span>}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {task.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => { e.stopPropagation(); markComplete(task); }}
                    >
                      ✓ Done
                    </Button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }}
                    className="text-xs text-red-400 hover:text-red-600 px-2"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "Edit task" : "Add maintenance task"} size="lg">
        <MaintenanceForm initial={editing || undefined} properties={properties} assets={assets} vendors={vendors} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}
