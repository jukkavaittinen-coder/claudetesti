"use client";
import { useEffect, useState } from "react";
import { FileText, Plus, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Document, Property, Asset } from "@/lib/types";

const DOC_TYPES = ["deed", "insurance", "warranty", "contract", "invoice", "permit", "appraisal", "other"];

function isExpiringSoon(date?: string) {
  if (!date) return false;
  const d = new Date(date);
  const now = new Date();
  const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 60;
}

function isExpired(date?: string) {
  if (!date) return false;
  return new Date(date) < new Date();
}

function DocumentForm({ initial, properties, assets, onSave, onClose }: {
  initial?: Partial<Document>; properties: Property[]; assets: Asset[];
  onSave: (d: Partial<Document>) => Promise<void>; onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    type: initial?.type || "other",
    propertyId: initial?.propertyId || "",
    assetId: initial?.assetId || "",
    description: initial?.description || "",
    issuer: initial?.issuer || "",
    referenceNumber: initial?.referenceNumber || "",
    expiryDate: initial?.expiryDate || "",
    fileUrl: initial?.fileUrl || "",
    fileName: initial?.fileName || "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Document name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        </div>
        <Select label="Type *" value={form.type} onChange={e => setForm({...form, type: e.target.value as Document["type"]})}>
          {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </Select>
        <Input label="Expiry date" type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} />
        <Select label="Property" value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value, assetId: ""})}>
          <option value="">No property</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Asset" value={form.assetId} onChange={e => setForm({...form, assetId: e.target.value, propertyId: ""})}>
          <option value="">No asset</option>
          {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        <Input label="Issuer / Authority" value={form.issuer} onChange={e => setForm({...form, issuer: e.target.value})} />
        <Input label="Reference / Policy #" value={form.referenceNumber} onChange={e => setForm({...form, referenceNumber: e.target.value})} />
        <div className="col-span-2">
          <Input label="File URL / Link" value={form.fileUrl} onChange={e => setForm({...form, fileUrl: e.target.value})} placeholder="https://..." />
        </div>
        <div className="col-span-2">
          <Textarea label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save document"}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Document | null>(null);
  const [filterType, setFilterType] = useState("all");

  async function load() {
    const [dr, pr, ar] = await Promise.all([fetch("/api/documents"), fetch("/api/properties"), fetch("/api/assets")]);
    if (dr.ok) setDocuments(await dr.json());
    if (pr.ok) setProperties(await pr.json());
    if (ar.ok) setAssets(await ar.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Partial<Document>) {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/documents/${editing.id}` : "/api/documents";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) { await load(); setShowModal(false); setEditing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this document?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = filterType === "all" ? documents : documents.filter(d => d.type === filterType);
  const expiring = documents.filter(d => isExpiringSoon(d.expiryDate) || isExpired(d.expiryDate));

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-700" /></div>;

  return (
    <div>
      <PageHeader
        title="Documents"
        description="Deeds, insurance, warranties and important files"
        icon={FileText}
        actions={
          <Button onClick={() => { setEditing(null); setShowModal(true); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add document
          </Button>
        }
      />

      {expiring.length > 0 && (
        <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">{expiring.length} document(s) expiring soon or expired</p>
            <p className="text-xs text-amber-600 mt-0.5">{expiring.map(d => d.name).join(", ")}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", ...DOC_TYPES].map(t => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterType === t ? "bg-stone-800 text-white" : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50"
            }`}>
            {t === "all" ? "All" : t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <FileText className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-500">No documents found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((doc) => {
            const expired = isExpired(doc.expiryDate);
            const expiringSoon = !expired && isExpiringSoon(doc.expiryDate);
            return (
              <Card key={doc.id} hover onClick={() => { setEditing(doc); setShowModal(true); }}
                className={expired ? "border-red-200" : expiringSoon ? "border-amber-200" : ""}>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-stone-900 truncate flex-1 pr-2">{doc.name}</h3>
                    <Badge variant={statusBadgeVariant(doc.type)}>{doc.type}</Badge>
                  </div>
                  <div className="space-y-1 text-sm text-stone-500">
                    {doc.propertyName && <p>Property: {doc.propertyName}</p>}
                    {doc.assetName && <p>Asset: {doc.assetName}</p>}
                    {doc.issuer && <p>Issuer: {doc.issuer}</p>}
                    {doc.referenceNumber && <p>Ref: {doc.referenceNumber}</p>}
                    {doc.expiryDate && (
                      <p className={expired ? "text-red-600 font-medium" : expiringSoon ? "text-amber-600 font-medium" : ""}>
                        {expired ? "⚠ Expired: " : expiringSoon ? "⚡ Expires: " : "Expires: "}
                        {doc.expiryDate}
                      </p>
                    )}
                  </div>
                  {doc.fileUrl && (
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="mt-2 inline-flex items-center text-xs text-blue-600 hover:text-blue-800">
                      View document →
                    </a>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                    className="mt-2 block text-xs text-red-400 hover:text-red-600">Delete</button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "Edit document" : "Add document"} size="lg">
        <DocumentForm initial={editing || undefined} properties={properties} assets={assets} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}
