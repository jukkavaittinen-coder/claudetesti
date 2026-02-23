import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToPerson } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  const db = getDb();
  const query = type
    ? "SELECT * FROM people WHERE type = ? ORDER BY name ASC"
    : "SELECT * FROM people ORDER BY name ASC";
  const rows = (type
    ? db.prepare(query).all(type)
    : db.prepare(query).all()) as Record<string, unknown>[];

  const people = rows.map((row) => {
    const person = rowToPerson(row);
    const props = db.prepare(`
      SELECT p.id, p.name FROM person_properties pp
      JOIN properties p ON pp.property_id = p.id
      WHERE pp.person_id = ?
    `).all(person.id) as { id: string; name: string }[];
    return {
      ...person,
      propertyIds: props.map((p) => p.id),
      propertyNames: props.map((p) => p.name),
    };
  });

  return NextResponse.json(people);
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
      INSERT INTO people (id, type, name, role, email, phone, company, specialty,
        rating, hourly_rate, contract_start, contract_end, notes, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.type, body.name, body.role, body.email || null, body.phone || null,
      body.company || null, body.specialty || null, body.rating || null,
      body.hourlyRate || null, body.contractStart || null, body.contractEnd || null,
      body.notes || null, body.isActive !== false ? 1 : 0, now, now
    );

    if (body.propertyIds?.length) {
      const insertProp = db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)");
      for (const propId of body.propertyIds) {
        insertProp.run(id, propId);
      }
    }

    const row = db.prepare("SELECT * FROM people WHERE id = ?").get(id) as Record<string, unknown>;
    const person = rowToPerson(row);
    const props = db.prepare(`
      SELECT p.id, p.name FROM person_properties pp
      JOIN properties p ON pp.property_id = p.id WHERE pp.person_id = ?
    `).all(id) as { id: string; name: string }[];

    return NextResponse.json({
      ...person,
      propertyIds: props.map((p) => p.id),
      propertyNames: props.map((p) => p.name),
    }, { status: 201 });
  } catch (error) {
    console.error("Create person error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
