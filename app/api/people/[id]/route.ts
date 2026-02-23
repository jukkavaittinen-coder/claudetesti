import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToPerson } from "@/lib/db";
import { getAuthUser, canWrite, canDelete } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const row = db.prepare("SELECT * FROM people WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const person = rowToPerson(row);
  const props = db.prepare(`
    SELECT p.id, p.name FROM person_properties pp
    JOIN properties p ON pp.property_id = p.id WHERE pp.person_id = ?
  `).all(id) as { id: string; name: string }[];

  return NextResponse.json({ ...person, propertyIds: props.map(p => p.id), propertyNames: props.map(p => p.name) });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canWrite(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    UPDATE people SET type=?, name=?, role=?, email=?, phone=?, company=?, specialty=?,
      rating=?, hourly_rate=?, contract_start=?, contract_end=?, notes=?, is_active=?, updated_at=?
    WHERE id=?
  `).run(
    body.type, body.name, body.role, body.email || null, body.phone || null,
    body.company || null, body.specialty || null, body.rating || null,
    body.hourlyRate || null, body.contractStart || null, body.contractEnd || null,
    body.notes || null, body.isActive !== false ? 1 : 0, now, id
  );

  db.prepare("DELETE FROM person_properties WHERE person_id = ?").run(id);
  if (body.propertyIds?.length) {
    const insertProp = db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)");
    for (const propId of body.propertyIds) insertProp.run(id, propId);
  }

  const row = db.prepare("SELECT * FROM people WHERE id = ?").get(id) as Record<string, unknown>;
  const person = rowToPerson(row);
  const props = db.prepare(`
    SELECT p.id, p.name FROM person_properties pp
    JOIN properties p ON pp.property_id = p.id WHERE pp.person_id = ?
  `).all(id) as { id: string; name: string }[];

  return NextResponse.json({ ...person, propertyIds: props.map(p => p.id), propertyNames: props.map(p => p.name) });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM people WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
