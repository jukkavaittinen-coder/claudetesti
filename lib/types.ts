export type UserRole = "owner" | "manager" | "staff" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Property {
  id: string;
  name: string;
  type: "primary_residence" | "vacation_home" | "rental" | "commercial" | "land";
  address: string;
  city: string;
  state: string;
  country: string;
  purchasePrice?: number;
  currentValue?: number;
  purchaseDate?: string;
  squareFootage?: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceExpiry?: string;
  notes?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type AssetCategory = "vehicle" | "art" | "jewelry" | "furniture" | "electronics" | "collectible" | "other";

export interface Asset {
  id: string;
  propertyId?: string;
  propertyName?: string;
  name: string;
  category: AssetCategory;
  description?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  purchasePrice?: number;
  currentValue?: number;
  purchaseDate?: string;
  condition: "excellent" | "good" | "fair" | "poor";
  location?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  warrantyExpiry?: string;
  imageUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PersonType = "staff" | "vendor";

export interface Person {
  id: string;
  type: PersonType;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  company?: string;
  specialty?: string;
  rating?: number;
  hourlyRate?: number;
  contractStart?: string;
  contractEnd?: string;
  propertyIds?: string[];
  propertyNames?: string[];
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = "deed" | "insurance" | "warranty" | "contract" | "invoice" | "permit" | "appraisal" | "other";

export interface Document {
  id: string;
  propertyId?: string;
  assetId?: string;
  propertyName?: string;
  assetName?: string;
  name: string;
  type: DocumentType;
  description?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  expiryDate?: string;
  issuer?: string;
  referenceNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "cancelled" | "overdue";
export type MaintenancePriority = "low" | "medium" | "high" | "urgent";
export type MaintenanceFrequency = "once" | "weekly" | "monthly" | "quarterly" | "annually";

export interface MaintenanceTask {
  id: string;
  propertyId?: string;
  assetId?: string;
  propertyName?: string;
  assetName?: string;
  vendorId?: string;
  vendorName?: string;
  title: string;
  description?: string;
  category: string;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  frequency: MaintenanceFrequency;
  scheduledDate: string;
  completedDate?: string;
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = "planning" | "in_progress" | "on_hold" | "completed" | "cancelled";

export interface Project {
  id: string;
  propertyId?: string;
  propertyName?: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  budget?: number;
  actualCost?: number;
  contractor?: string;
  contractorPhone?: string;
  progress?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProperties: number;
  totalAssets: number;
  totalStaff: number;
  totalVendors: number;
  pendingMaintenance: number;
  activeProjects: number;
  upcomingDocumentExpiries: number;
  totalPortfolioValue: number;
}

export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}
