import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToProject } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare(`
    SELECT pr.*, p.name as property_name
    FROM projects pr
    LEFT JOIN properties p ON pr.property_id = p.id
    ORDER BY pr.created_at DESC
  `).all() as Record<string, unknown>[];
  return NextResponse.json(rows.map(rowToProject));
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
      INSERT INTO projects (id, property_id, name, description, status, start_date,
        end_date, budget, actual_cost, contractor, contractor_phone, progress, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.propertyId || null, body.name, body.description || null,
      body.status || "planning", body.startDate || null, body.endDate || null,
      body.budget || null, body.actualCost || null, body.contractor || null,
      body.contractorPhone || null, body.progress || 0, body.notes || null, now, now
    );

    const row = db.prepare(`
      SELECT pr.*, p.name as property_name FROM projects pr
      LEFT JOIN properties p ON pr.property_id = p.id WHERE pr.id = ?
    `).get(id) as Record<string, unknown>;
    return NextResponse.json(rowToProject(row), { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
