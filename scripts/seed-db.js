// Demo data seed script
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const fs = require("fs");

const DB_PATH = process.env.DATABASE_PATH || "./data/estate.db";

async function seed() {
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // Initialize schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'viewer', avatar TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS properties (id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, address TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL, country TEXT NOT NULL DEFAULT 'USA', purchase_price REAL, current_value REAL, purchase_date TEXT, square_footage REAL, bedrooms INTEGER, bathrooms REAL, year_built INTEGER, insurance_provider TEXT, insurance_policy_number TEXT, insurance_expiry TEXT, notes TEXT, image_url TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS assets (id TEXT PRIMARY KEY, property_id TEXT REFERENCES properties(id) ON DELETE SET NULL, name TEXT NOT NULL, category TEXT NOT NULL, description TEXT, brand TEXT, model TEXT, serial_number TEXT, purchase_price REAL, current_value REAL, purchase_date TEXT, condition TEXT NOT NULL DEFAULT 'good', location TEXT, insurance_provider TEXT, insurance_policy_number TEXT, warranty_expiry TEXT, image_url TEXT, notes TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL, email TEXT, phone TEXT, company TEXT, specialty TEXT, rating REAL, hourly_rate REAL, contract_start TEXT, contract_end TEXT, notes TEXT, is_active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS person_properties (person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE, PRIMARY KEY (person_id, property_id));
    CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY, property_id TEXT REFERENCES properties(id) ON DELETE SET NULL, asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL, name TEXT NOT NULL, type TEXT NOT NULL, description TEXT, file_url TEXT, file_name TEXT, file_size INTEGER, expiry_date TEXT, issuer TEXT, reference_number TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS maintenance_tasks (id TEXT PRIMARY KEY, property_id TEXT REFERENCES properties(id) ON DELETE SET NULL, asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL, vendor_id TEXT REFERENCES people(id) ON DELETE SET NULL, title TEXT NOT NULL, description TEXT, category TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'scheduled', priority TEXT NOT NULL DEFAULT 'medium', frequency TEXT NOT NULL DEFAULT 'once', scheduled_date TEXT NOT NULL, completed_date TEXT, estimated_cost REAL, actual_cost REAL, notes TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, property_id TEXT REFERENCES properties(id) ON DELETE SET NULL, name TEXT NOT NULL, description TEXT, status TEXT NOT NULL DEFAULT 'planning', start_date TEXT, end_date TEXT, budget REAL, actual_cost REAL, contractor TEXT, contractor_phone TEXT, progress INTEGER DEFAULT 0, notes TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
  `);

  // Check if already seeded
  const existingUser = db.prepare("SELECT id FROM users WHERE email = 'demo@estatehub.com'").get();
  if (existingUser) {
    console.log("Database already seeded.");
    return;
  }

  console.log("Seeding database with demo data...");

  const passwordHash = await bcrypt.hash("demo1234", 12);
  const userId = uuidv4();
  db.prepare("INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)").run(userId, "Alex Morgan", "demo@estatehub.com", passwordHash, "owner");

  // Properties
  const prop1 = uuidv4(), prop2 = uuidv4(), prop3 = uuidv4();
  db.prepare("INSERT INTO properties (id, name, type, address, city, state, country, purchase_price, current_value, purchase_date, square_footage, bedrooms, bathrooms, year_built, insurance_provider, insurance_policy_number, insurance_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(prop1, "Main Residence", "primary_residence", "1247 Elm Estate Drive", "Greenwich", "CT", "USA", 3200000, 4100000, "2015-06-15", 6800, 6, 5.5, 2012, "Chubb Insurance", "CHB-2024-8847", "2026-08-15");
  db.prepare("INSERT INTO properties (id, name, type, address, city, state, country, purchase_price, current_value, purchase_date, square_footage, bedrooms, bathrooms, year_built, insurance_provider, insurance_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(prop2, "Hamptons Beach House", "vacation_home", "42 Ocean View Lane", "Southampton", "NY", "USA", 2800000, 3500000, "2018-03-20", 4200, 5, 4, 2005, "AIG Private Client", "2025-04-30");
  db.prepare("INSERT INTO properties (id, name, type, address, city, state, country, purchase_price, current_value, purchase_date, square_footage, bedrooms, bathrooms, year_built) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(prop3, "Aspen Ski Chalet", "vacation_home", "89 Mountain Ridge Rd", "Aspen", "CO", "USA", 4500000, 5200000, "2020-11-01", 5500, 6, 5, 2019);

  // Assets
  const asset1 = uuidv4(), asset2 = uuidv4(), asset3 = uuidv4(), asset4 = uuidv4(), asset5 = uuidv4();
  db.prepare("INSERT INTO assets (id, property_id, name, category, brand, model, purchase_price, current_value, purchase_date, condition, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(asset1, prop1, "2023 Range Rover SVAutobiography", "vehicle", "Land Rover", "Range Rover SVAutobiography", 185000, 160000, "2023-01-15", "excellent", "Main garage");
  db.prepare("INSERT INTO assets (id, property_id, name, category, brand, model, purchase_price, current_value, purchase_date, condition, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(asset2, prop1, "2021 Ferrari SF90 Stradale", "vehicle", "Ferrari", "SF90 Stradale", 510000, 490000, "2021-06-01", "excellent", "Main garage");
  db.prepare("INSERT INTO assets (id, property_id, name, category, description, purchase_price, current_value, purchase_date, condition, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(asset3, prop1, "Abstract Blue Oil Painting", "art", "18th century oil on canvas, unsigned European master", 85000, 120000, "2019-04-10", "good", "Living room");
  db.prepare("INSERT INTO assets (id, property_id, name, category, brand, model, purchase_price, current_value, purchase_date, condition, location, warranty_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(asset4, prop1, "Steinway Model D Concert Grand Piano", "furniture", "Steinway & Sons", "Model D", 190000, 195000, "2017-09-15", "excellent", "Music room", "2027-09-15");
  db.prepare("INSERT INTO assets (id, property_id, name, category, brand, purchase_price, current_value, purchase_date, condition, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(asset5, prop2, "Emerald & Diamond Necklace", "jewelry", "Cartier", 45000, 65000, "2020-12-01", "excellent", "Safe deposit box");

  // People
  const staff1 = uuidv4(), staff2 = uuidv4(), vendor1 = uuidv4(), vendor2 = uuidv4();
  db.prepare("INSERT INTO people (id, type, name, role, email, phone, hourly_rate, contract_start, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(staff1, "staff", "Maria Santos", "Head Housekeeper", "maria.santos@email.com", "+1 (203) 555-0142", 35, "2018-03-01", 1);
  db.prepare("INSERT INTO people (id, type, name, role, email, phone, hourly_rate, contract_start, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(staff2, "staff", "James Wilson", "Estate Manager", "james.wilson@email.com", "+1 (203) 555-0187", 85, "2016-01-15", 1);
  db.prepare("INSERT INTO people (id, type, name, role, email, phone, company, specialty, rating, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(vendor1, "vendor", "Robert Chen", "HVAC Technician", "rchen@coldpro.com", "+1 (203) 555-0234", "ColdPro HVAC Services", "HVAC & Climate Control", 4.8, 1);
  db.prepare("INSERT INTO people (id, type, name, role, email, phone, company, specialty, rating, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(vendor2, "vendor", "Lisa Gardner", "Landscape Architect", "lgardner@greenscapes.com", "+1 (516) 555-0089", "Greenscapes Elite", "Landscape & Garden", 5.0, 1);

  db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)").run(staff1, prop1);
  db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)").run(staff1, prop2);
  db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)").run(staff2, prop1);
  db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)").run(staff2, prop2);
  db.prepare("INSERT OR IGNORE INTO person_properties (person_id, property_id) VALUES (?, ?)").run(staff2, prop3);

  // Documents
  const today = new Date().toISOString().slice(0, 10);
  const in45days = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10);
  db.prepare("INSERT INTO documents (id, property_id, name, type, issuer, reference_number, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop1, "Main Residence Property Deed", "deed", "Greenwich County Clerk", "DEED-2015-47823", null);
  db.prepare("INSERT INTO documents (id, property_id, name, type, issuer, reference_number, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop1, "Homeowners Insurance Policy", "insurance", "Chubb Insurance", "CHB-2024-8847", "2026-08-15");
  db.prepare("INSERT INTO documents (id, property_id, name, type, issuer, reference_number, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop2, "Hamptons Beach House Insurance", "insurance", "AIG Private Client", "AIG-44521-B", in45days);
  db.prepare("INSERT INTO documents (id, asset_id, name, type, issuer, expiry_date) VALUES (?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), asset4, "Steinway Grand Piano Warranty", "warranty", "Steinway & Sons", "2027-09-15");

  // Maintenance
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  db.prepare("INSERT INTO maintenance_tasks (id, property_id, vendor_id, title, category, status, priority, frequency, scheduled_date, estimated_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop1, vendor1, "Annual HVAC Service & Filter Replacement", "HVAC", "scheduled", "high", "annually", nextWeek, 850);
  db.prepare("INSERT INTO maintenance_tasks (id, property_id, vendor_id, title, category, status, priority, frequency, scheduled_date, estimated_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop2, vendor2, "Spring Garden Preparation & Planting", "Landscaping", "scheduled", "medium", "annually", nextMonth, 2400);
  db.prepare("INSERT INTO maintenance_tasks (id, property_id, title, category, status, priority, frequency, scheduled_date, estimated_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop1, "Pool Chemical Balance Check", "Pool", "overdue", "urgent", "monthly", yesterday, 150);
  db.prepare("INSERT INTO maintenance_tasks (id, property_id, title, category, status, priority, frequency, scheduled_date, estimated_cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop3, "Snow Removal Contract Setup", "Structural", "scheduled", "high", "annually", nextWeek, 3500);

  // Projects
  db.prepare("INSERT INTO projects (id, property_id, name, description, status, start_date, end_date, budget, actual_cost, contractor, contractor_phone, progress) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop1, "Kitchen Renovation", "Full kitchen remodel with custom cabinetry, marble countertops, and professional appliances", "in_progress", "2025-09-01", "2026-03-01", 280000, 165000, "Elite Renovations Inc.", "+1 (203) 555-0312", 65);
  db.prepare("INSERT INTO projects (id, property_id, name, description, status, start_date, end_date, budget, contractor, progress) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop2, "Pool House Extension", "Adding a new guest suite above the pool house with 2 bedrooms and full bathroom", "planning", "2026-05-01", "2026-09-30", 450000, "Coastal Builders LLC", 0);
  db.prepare("INSERT INTO projects (id, property_id, name, description, status, start_date, end_date, budget, actual_cost, contractor, progress) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(uuidv4(), prop3, "Smart Home Integration", "Installing whole-home automation system including lighting, security, climate, and audio-visual", "in_progress", "2025-11-01", "2026-02-15", 95000, 78000, "TechHome Systems", 85);

  console.log("✅ Demo database seeded successfully!");
  console.log("   Email: demo@estatehub.com");
  console.log("   Password: demo1234");

  db.close();
}

seed().catch(console.error);
