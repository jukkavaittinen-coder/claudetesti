import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToMaintenance } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare(`
    SELECT m.*, p.name as property_name, a.name as asset_name, pe.name as vendor_name
    FROM maintenance_tasks m
    LEFT JOIN properties p ON m.property_id = p.id
    LEFT JOIN assets a ON m.asset_id = a.id
    LEFT JOIN people pe ON m.vendor_id = pe.id
    ORDER BY m.scheduled_date ASC
  `).all() as Record<string, unknown>[];
  return NextResponse.json(rows.map(rowToMaintenance));
}

export async function POST(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canWrite(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const id = uuidv4();
    const now = new Date().toISOString();
    const db = getDb();

    db.prepare(`
      INSERT INTO maintenance_tasks (id, property_id, asset_id, vendor_id, title,
        description, category, status, priority, frequency, scheduled_date,
        completed_date, estimated_cost, actual_cost, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.propertyId || null, body.assetId || null, body.vendorId || null,
      body.title, body.description || null, body.category,
      body.status || "scheduled", body.priority || "medium",
      body.frequency || "once", body.scheduledDate,
      body.completedDate || null, body.estimatedCost || null,
      body.actualCost || null, body.notes || null, now, now
    );

    const row = db.prepare(`
      SELECT m.*, p.name as property_name, a.name as asset_name, pe.name as vendor_name
      FROM maintenance_tasks m
      LEFT JOIN properties p ON m.property_id = p.id
      LEFT JOIN assets a ON m.asset_id = a.id
      LEFT JOIN people pe ON m.vendor_id = pe.id WHERE m.id = ?
    `).get(id) as Record<string, unknown>;
    return NextResponse.json(rowToMaintenance(row), { status: 201 });
  } catch (error) {
    console.error("Create maintenance error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
