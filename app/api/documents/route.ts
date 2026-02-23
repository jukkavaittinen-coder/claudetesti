import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb, rowToDocument } from "@/lib/db";
import { getAuthUser, canWrite } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare(`
    SELECT d.*, p.name as property_name, a.name as asset_name
    FROM documents d
    LEFT JOIN properties p ON d.property_id = p.id
    LEFT JOIN assets a ON d.asset_id = a.id
    ORDER BY d.created_at DESC
  `).all() as Record<string, unknown>[];
  return NextResponse.json(rows.map(rowToDocument));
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
      INSERT INTO documents (id, property_id, asset_id, name, type, description,
        file_url, file_name, file_size, expiry_date, issuer, reference_number, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, body.propertyId || null, body.assetId || null, body.name, body.type,
      body.description || null, body.fileUrl || null, body.fileName || null,
      body.fileSize || null, body.expiryDate || null, body.issuer || null,
      body.referenceNumber || null, now, now
    );

    const row = db.prepare(`
      SELECT d.*, p.name as property_name, a.name as asset_name FROM documents d
      LEFT JOIN properties p ON d.property_id = p.id
      LEFT JOIN assets a ON d.asset_id = a.id WHERE d.id = ?
    `).get(id) as Record<string, unknown>;
    return NextResponse.json(rowToDocument(row), { status: 201 });
  } catch (error) {
    console.error("Create document error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
