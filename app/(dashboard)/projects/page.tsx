"use client";
import { useEffect, useState } from "react";
import { FolderOpen, Plus, Calendar, DollarSign } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Project, Property } from "@/lib/types";

const STATUSES = ["planning", "in_progress", "on_hold", "completed", "cancelled"];

function ProjectForm({ initial, properties, onSave, onClose }: {
  initial?: Partial<Project>; properties: Property[];
  onSave: (d: Partial<Project>) => Promise<void>; onClose: () => void;
}) {
  const [form, setForm] = useState({
    propertyId: initial?.propertyId || "",
    name: initial?.name || "",
    description: initial?.description || "",
    status: initial?.status || "planning",
    startDate: initial?.startDate || "",
    endDate: initial?.endDate || "",
    budget: initial?.budget?.toString() || "",
    actualCost: initial?.actualCost?.toString() || "",
    contractor: initial?.contractor || "",
    contractorPhone: initial?.contractorPhone || "",
    progress: initial?.progress?.toString() || "0",
    notes: initial?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      budget: form.budget ? parseFloat(form.budget) : undefined,
      actualCost: form.actualCost ? parseFloat(form.actualCost) : undefined,
      progress: form.progress ? parseInt(form.progress) : 0,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Project name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        </div>
        <Select label="Property" value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value})}>
          <option value="">No property</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Status *" value={form.status} onChange={e => setForm({...form, status: e.target.value as Project["status"]})}>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </Select>
        <Input label="Start date" type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
        <Input label="End date" type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} />
        <Input label="Budget ($)" type="number" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} />
        <Input label="Actual cost ($)" type="number" value={form.actualCost} onChange={e => setForm({...form, actualCost: e.target.value})} />
        <Input label="Contractor" value={form.contractor} onChange={e => setForm({...form, contractor: e.target.value})} />
        <Input label="Contractor phone" value={form.contractorPhone} onChange={e => setForm({...form, contractorPhone: e.target.value})} />
        <div className="col-span-2">
          <Input label={`Progress: ${form.progress}%`} type="range" min="0" max="100" value={form.progress} onChange={e => setForm({...form, progress: e.target.value})} className="accent-stone-700" />
        </div>
        <div className="col-span-2">
          <Textarea label="Description / Notes" value={form.description || form.notes} onChange={e => setForm({...form, description: e.target.value, notes: e.target.value})} rows={3} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save project"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [filterStatus, setFilterStatus] = useState("active");

  async function load() {
    const [pr, pp] = await Promise.all([fetch("/api/projects"), fetch("/api/properties")]);
    if (pr.ok) setProjects(await pr.json());
    if (pp.ok) setProperties(await pp.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<Project>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/projects/${editing.id}` : "/api/projects";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = filterStatus === "active"
    ? projects.filter(p => ["planning", "in_progress", "on_hold"].includes(p.status))
    : filterStatus === "all" ? projects
    : projects.filter(p => p.status === filterStatus);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Track renovations, repairs, and major works"
        icon={FolderOpen}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add project
          </Button>
        }
      />

      <div className="flex gap-2 mb-6">
        {[["active", "Active"], ["all", "All"], ["completed", "Completed"]].map(([v, l]) => (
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
          <FolderOpen className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No projects found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((project) => (
            <Card key={project.id} hover onClick={() => { setEditing(project); setShowModal(true); }}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-stone-900 text-lg">{project.name}</h3>
                    {project.propertyName && <p className="text-sm text-stone-400">{project.propertyName}</p>}
                  </div>
                  <Badge variant={statusBadgeVariant(project.status)}>{project.status.replace("_", " ")}</Badge>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-stone-500 mb-1">
                    <span>Progress</span>
                    <span>{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  {project.budget && (
                    <div>
                      <p className="text-xs text-stone-400">Budget</p>
                      <p className="font-medium flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" />${project.budget.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {project.actualCost && (
                    <div>
                      <p className="text-xs text-stone-400">Actual cost</p>
                      <p className={`font-medium ${project.budget && project.actualCost > project.budget ? "text-red-600" : ""}`}>
                        ${project.actualCost.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {project.endDate && (
                    <div>
                      <p className="text-xs text-stone-400">Due date</p>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />{project.endDate}
                      </p>
                    </div>
                  )}
                  {project.contractor && (
                    <div>
                      <p className="text-xs text-stone-400">Contractor</p>
                      <p className="font-medium">{project.contractor}</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                  className="mt-3 text-xs text-red-400 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "Edit project" : "Add project"} size="lg">
        <ProjectForm initial={editing || undefined} properties={properties} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}
