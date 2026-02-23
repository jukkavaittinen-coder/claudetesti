import { NextRequest, NextResponse } from "next/server";
import { getDb, rowToDocument } from "@/lib/db";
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
    UPDATE documents SET property_id=?, asset_id=?, name=?, type=?, description=?,
      file_url=?, file_name=?, file_size=?, expiry_date=?, issuer=?, reference_number=?, updated_at=?
    WHERE id=?
  `).run(
    body.propertyId || null, body.assetId || null, body.name, body.type,
    body.description || null, body.fileUrl || null, body.fileName || null,
    body.fileSize || null, body.expiryDate || null, body.issuer || null,
    body.referenceNumber || null, now, id
  );

  const row = db.prepare(`
    SELECT d.*, p.name as property_name, a.name as asset_name FROM documents d
    LEFT JOIN properties p ON d.property_id = p.id
    LEFT JOIN assets a ON d.asset_id = a.id WHERE d.id = ?
  `).get(id) as Record<string, unknown>;
  return NextResponse.json(rowToDocument(row));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canDelete(authUser.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM documents WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
