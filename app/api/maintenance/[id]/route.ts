import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToMaintenance } from "@/lib/db";
import { getAuthUser, canWrite, canDelete } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canWrite(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    UPDATE maintenance_tasks SET property_id=?, asset_id=?, vendor_id=?, title=?,
      description=?, category=?, status=?, priority=?, frequency=?, scheduled_date=?,
      completed_date=?, estimated_cost=?, actual_cost=?, notes=?, updated_at=?
    WHERE id=?
  `).run(
    body.propertyId || null, body.assetId || null, body.vendorId || null,
    body.title, body.description || null, body.category,
    body.status || "scheduled", body.priority || "medium",
    body.frequency || "once", body.scheduledDate,
    body.completedDate || null, body.estimatedCost || null,
    body.actualCost || null, body.notes || null, now, id
  );

  const row = db.prepare(`
    SELECT m.*, p.name as property_name, a.name as asset_name, pe.name as vendor_name
    FROM maintenance_tasks m
    LEFT JOIN properties p ON m.property_id = p.id
    LEFT JOIN assets a ON m.asset_id = a.id
    LEFT JOIN people pe ON m.vendor_id = pe.id WHERE m.id = ?
  `).get(id) as Record<string, unknown>;
  return NextResponse.json(rowToMaintenance(row));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM maintenance_tasks WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
