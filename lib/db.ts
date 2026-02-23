import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_PATH = process.env.DATABASE_PATH || "./data/estate.db";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dbDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initializeSchema(db);
  }
  return db;
}

function initializeSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      avatar TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'USA',
      purchase_price REAL,
      current_value REAL,
      purchase_date TEXT,
      square_footage REAL,
      bedrooms INTEGER,
      bathrooms REAL,
      year_built INTEGER,
      insurance_provider TEXT,
      insurance_policy_number TEXT,
      insurance_expiry TEXT,
      notes TEXT,
      image_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      brand TEXT,
      model TEXT,
      serial_number TEXT,
      purchase_price REAL,
      current_value REAL,
      purchase_date TEXT,
      condition TEXT NOT NULL DEFAULT 'good',
      location TEXT,
      insurance_provider TEXT,
      insurance_policy_number TEXT,
      warranty_expiry TEXT,
      image_url TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      company TEXT,
      specialty TEXT,
      rating REAL,
      hourly_rate REAL,
      contract_start TEXT,
      contract_end TEXT,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS person_properties (
      person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      PRIMARY KEY (person_id, property_id)
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
      asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      file_url TEXT,
      file_name TEXT,
      file_size INTEGER,
      expiry_date TEXT,
      issuer TEXT,
      reference_number TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS maintenance_tasks (
      id TEXT PRIMARY KEY,
      property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
      asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
      vendor_id TEXT REFERENCES people(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'scheduled',
      priority TEXT NOT NULL DEFAULT 'medium',
      frequency TEXT NOT NULL DEFAULT 'once',
      scheduled_date TEXT NOT NULL,
      completed_date TEXT,
      estimated_cost REAL,
      actual_cost REAL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'planning',
      start_date TEXT,
      end_date TEXT,
      budget REAL,
      actual_cost REAL,
      contractor TEXT,
      contractor_phone TEXT,
      progress INTEGER DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function rowToProperty(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    address: row.address,
    city: row.city,
    state: row.state,
    country: row.country,
    purchasePrice: row.purchase_price,
    currentValue: row.current_value,
    purchaseDate: row.purchase_date,
    squareFootage: row.square_footage,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    yearBuilt: row.year_built,
    insuranceProvider: row.insurance_provider,
    insurancePolicyNumber: row.insurance_policy_number,
    insuranceExpiry: row.insurance_expiry,
    notes: row.notes,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToAsset(row: Record<string, unknown>) {
  return {
    id: row.id,
    propertyId: row.property_id,
    propertyName: row.property_name,
    name: row.name,
    category: row.category,
    description: row.description,
    brand: row.brand,
    model: row.model,
    serialNumber: row.serial_number,
    purchasePrice: row.purchase_price,
    currentValue: row.current_value,
    purchaseDate: row.purchase_date,
    condition: row.condition,
    location: row.location,
    insuranceProvider: row.insurance_provider,
    insurancePolicyNumber: row.insurance_policy_number,
    warrantyExpiry: row.warranty_expiry,
    imageUrl: row.image_url,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToPerson(row: Record<string, unknown>) {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    role: row.role,
    email: row.email,
    phone: row.phone,
    company: row.company,
    specialty: row.specialty,
    rating: row.rating,
    hourlyRate: row.hourly_rate,
    contractStart: row.contract_start,
    contractEnd: row.contract_end,
    notes: row.notes,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToMaintenance(row: Record<string, unknown>) {
  return {
    id: row.id,
    propertyId: row.property_id,
    assetId: row.asset_id,
    propertyName: row.property_name,
    assetName: row.asset_name,
    vendorId: row.vendor_id,
    vendorName: row.vendor_name,
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status,
    priority: row.priority,
    frequency: row.frequency,
    scheduledDate: row.scheduled_date,
    completedDate: row.completed_date,
    estimatedCost: row.estimated_cost,
    actualCost: row.actual_cost,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToProject(row: Record<string, unknown>) {
  return {
    id: row.id,
    propertyId: row.property_id,
    propertyName: row.property_name,
    name: row.name,
    description: row.description,
    status: row.status,
    startDate: row.start_date,
    endDate: row.end_date,
    budget: row.budget,
    actualCost: row.actual_cost,
    contractor: row.contractor,
    contractorPhone: row.contractor_phone,
    progress: row.progress,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToDocument(row: Record<string, unknown>) {
  return {
    id: row.id,
    propertyId: row.property_id,
    assetId: row.asset_id,
    propertyName: row.property_name,
    assetName: row.asset_name,
    name: row.name,
    type: row.type,
    description: row.description,
    fileUrl: row.file_url,
    fileName: row.file_name,
    fileSize: row.file_size,
    expiryDate: row.expiry_date,
    issuer: row.issuer,
    referenceNumber: row.reference_number,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
