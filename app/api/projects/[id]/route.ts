import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToProject } from "@/lib/db";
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
    UPDATE projects SET property_id=?, name=?, description=?, status=?, start_date=?,
      end_date=?, budget=?, actual_cost=?, contractor=?, contractor_phone=?, progress=?, notes=?, updated_at=?
    WHERE id=?
  `).run(
    body.propertyId || null, body.name, body.description || null,
    body.status || "planning", body.startDate || null, body.endDate || null,
    body.budget || null, body.actualCost || null, body.contractor || null,
    body.contractorPhone || null, body.progress || 0, body.notes || null, now, id
  );

  const row = db.prepare(`
    SELECT pr.*, p.name as property_name FROM projects pr
    LEFT JOIN properties p ON pr.property_id = p.id WHERE pr.id = ?
  `).get(id) as Record<string, unknown>;
  return NextResponse.json(rowToProject(row));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
