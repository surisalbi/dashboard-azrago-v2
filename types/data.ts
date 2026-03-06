// types/data.ts

// Base types for Prisma enums
export type ConsultantStatus = 'RECEIVED' | 'REVIEWING' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED';
export type LeadStatus = 'HOT' | 'WARM' | 'COLD';
export type DealStatus = 'DEAL' | 'LOST' | 'HOLD' | 'EXPIRED';
export type InvoiceStatus = 'SENT' | 'ONPROGRESS' | 'DONE' | 'CANCELLED';
export type PaymentType = 'DP' | 'TERMIN' | 'PELUNASAN';
export type PaymentStatusEnum = 'PENDING' | 'UPLOADED' | 'VERIFIED' | 'REJECTED' | 'CANCELLED';
export type RundownCategory =
  | 'HOTEL'
  | 'TRANSPORT'
  | 'RESTO'
  | 'TOURIST_SPOT'
  | 'ATTRACTION'
  | 'FREE_TEXT';
export type CostingItemType =
  | 'VENDOR_BASE'
  | 'VENDOR_ADDITIONAL'
  | 'SERVICE_FEE'
  | 'TAX'
  | 'ADMINISTRATION'
  | 'OTHER';

// 🔥 NEW: Assignment Status Types
export type AssignmentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISED' | null;

// 🔥 NEW: Notification Types
export type NotificationType =
  | 'PAYMENT_APPROVAL_NEEDED'
  | 'PAYMENT_APPROVED'
  | 'PAYMENT_REJECTED'
  | 'INVOICE_APPROVAL_NEEDED'
  | 'INVOICE_APPROVED'
  | 'INVOICE_REJECTED'
  | 'RUNDOWN_APPROVAL_NEEDED'
  | 'RUNDOWN_APPROVED'
  | 'RUNDOWN_REJECTED'
  | 'INQUIRY_ASSIGNED'
  | 'LEAD_UPDATED'
  | 'INFO'
  | 'WARNING';

export type PriorityLevel = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

// Location Types
export interface Location {
  id: number;
  name: string;
  createdAt: Date | string;
  attractionTickets?: AttractionTicket[];
  buses?: Bus[];
  hotels?: Hotel[];
  packages?: Package[];
  rentalCars?: RentalCar[];
  restaurants?: Resto[];
  touristSpots?: TouristSpot[];
}

export interface AttractionTicket {
  id: number;
  name: string;
  location?: string | null;
  locationId?: number | null;
  price?: number | null;
  contact?: string | null;
  createdAt: Date | string;
  locations?: Location | null;
}

export interface Package {
  id: number;
  name: string;
  city?: string | null;
  locationId?: number | null;
  price?: number | null;
  commission?: number | null;
  details?: string | null;
  contact?: string | null;
  createdAt: Date | string;
  locations?: Location | null;
}

// Vendor Types
export interface VendorBase {
  id: number;
  contact?: string | null;
  createdAt: Date | string;
}

export interface Hotel extends VendorBase {
  name: string;
  address?: string | null;
  city?: string | null;
  locationId?: number | null;
  price?: number | null;
  locations?: Location | null;
  inquiries?: InquiryHotel[];
}

export interface Bus extends VendorBase {
  provider: string;
  city?: string | null;
  locationId?: number | null;
  seatCount?: number | null;
  pricePerDay?: number | null;
  locations?: Location | null;
  inquiries?: InquiryBus[];
}

export interface RentalCar extends VendorBase {
  brand: string;
  model: string;
  city?: string | null;
  locationId?: number | null;
  pricePerDay?: number | null;
  locations?: Location | null;
  inquiries?: InquiryRentalCar[];
}

export interface Resto extends VendorBase {
  name: string;
  address?: string | null;
  city?: string | null;
  locationId?: number | null;
  price?: number | null;
  locations?: Location | null;
  inquiries?: InquiryResto[];
}

export interface TouristSpot extends VendorBase {
  name: string;
  city?: string | null;
  address?: string | null;
  locationId?: number | null;
  ticket?: number | null;
  locations?: Location | null;
  inquiries?: InquiryTouristSpot[];
}

// Junction Table Types
export interface InquiryHotel {
  id: string;
  inquiryId: string;
  hotelId: number;
  hotel?: Hotel;
  additionalCosts?: AdditionalCost[];
}

export interface InquiryBus {
  id: string;
  inquiryId: string;
  busId: number;
  bus?: Bus;
  additionalCosts?: AdditionalCost[];
}

export interface InquiryRentalCar {
  id: string;
  inquiryId: string;
  rentalCarId: number;
  rentalCar?: RentalCar;
  additionalCosts?: AdditionalCost[];
}

export interface InquiryResto {
  id: string;
  inquiryId: string;
  restoId: number;
  resto?: Resto;
  additionalCosts?: AdditionalCost[];
}

export interface InquiryTouristSpot {
  id: string;
  inquiryId: string;
  touristSpotId: number;
  touristSpot?: TouristSpot;
  additionalCosts?: AdditionalCost[];
}

// Additional Cost Types
export interface AdditionalCost {
  id: string;
  inquiryId: string;
  inquiryBusId?: string | null;
  inquiryHotelId?: string | null;
  inquiryRestoId?: string | null;
  inquiryRentalCarId?: string | null;
  inquiryTouristSpotId?: string | null;
  vendorId: number;
  vendorType: string;
  itemName: string;
  description?: string | null;
  price: number;
  quantity: number;
  unit: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  inquiryBus?: InquiryBus | null;
  inquiryHotel?: InquiryHotel | null;
  inquiry?: Inquiry;
  inquiryRentalCar?: InquiryRentalCar | null;
  inquiryResto?: InquiryResto | null;
  inquiryTouristSpot?: InquiryTouristSpot | null;
  costingItems?: CostingItem[];
}

// Costing Types
export interface CostingItem {
  id: string;
  costingId: string;
  itemType: CostingItemType;
  vendorId?: number | null;
  vendorType?: string | null;
  additionalCostId?: string | null;
  title: string;
  description?: string | null;
  qty: number;
  price: number;
  unit?: string | null;
  vendorName?: string | null;
  vendorContact?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  additionalCost?: AdditionalCost | null;
  costing?: Costing;
}

export interface Costing {
  id: string;
  inquiryId: string;
  consultantId?: number | null;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  consultant?: User | null;
  inquiry?: Inquiry;
  items: CostingItem[];
}

// Payment Types
export interface Payment {
  id: string;
  inquiryId: string;
  amount: number;
  paymentType: PaymentType;
  paymentDate: Date | string;
  dueDate?: Date | string | null;
  title?: string | null;
  method?: string | null;
  currency?: string | null;
  status: PaymentStatusEnum;
  proofUrl?: string | null;
  receiptUrl?: string | null;
  notes?: string | null;
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  verifiedBy?: number | null;
  verifiedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  inquiry?: Inquiry;
  verifier?: User | null;
}

// Rundown Types
export interface RundownItem {
  id: string;
  dayId: string;
  time?: string | null;
  title: string;
  notes?: string | null;
  order: number;
  category: RundownCategory;
  referenceId?: number | null;
  referenceType?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  day?: RundownDay;
}

export interface RundownDay {
  id: string;
  rundownId: string;
  dayNumber: number;
  title?: string | null;
  date?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  rundown?: Rundown;
  items: RundownItem[];
}

export interface Rundown {
  id: string;
  inquiryId: string;
  title?: string | null;
  notes?: string | null;
  isLocked: boolean;

  // NEW: Assignment fields
  assignmentStatus?: AssignmentStatus;
  assignedToId?: number | null;
  assignedAt?: Date | string | null;

  createdAt: Date | string;
  updatedAt: Date | string;
  inquiry: Inquiry;
  days: RundownDay[];

  // NEW: Relations
  assignedTo?: User | null;

  consultant?: {
    id: number;
    fullname: string;
    username?: string;
  } | null;
}

// Invoice Assignment Types
export interface InvoiceAssignment {
  id: string;
  inquiryId: string;
  consultantId: number;
  salesId: number;
  adminId: number;
  status: InvoiceStatus;
  notes?: string | null;
  assignedAt: Date | string;
  updatedAt: Date | string;
  isComplete: boolean;
  calculatedGrandTotal?: number | null;
  calculatedPricePerPax?: number | null;
  admin: User;
  consultant: User;
  inquiry: Inquiry;
  sales: User;
}

// Payment Status Types
export interface PaymentStatus {
  id: string;
  inquiryId: string;
  approvedOwner: boolean;
  dpPaid: boolean;
  invoiceRequest: boolean;
  invoiceUrl?: string | null;
  notifyOwner: boolean;
  finalPaymentRequested: boolean;
  fullyPaid: boolean;
  updatedAt: Date | string;
  createdAt: Date | string;
  inquiry?: Inquiry;
}

// Finance Report Types
export interface FinanceReport {
  id: string;
  inquiryId: string;
  dpInvoiceUrl?: string | null;
  dpReceiptUrl?: string | null;
  finalInvoiceUrl?: string | null;
  finalReceiptUrl?: string | null;
  profit: number;
  loss: number;
  notes?: string | null;
  archived: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  inquiry?: Inquiry;
}

// User Types
export interface User {
  id: number;
  username: string;
  fullname: string;
  role: string;
  createdAt: Date | string;
  consultantInquiries?: ConsultantInquiry[];
  costings?: Costing[];
  inquiries?: Inquiry[];
  invoiceAsAdmin?: InvoiceAssignment[];
  invoiceAsConsultant?: InvoiceAssignment[];
  invoiceAsSales?: InvoiceAssignment[];
  leads?: Lead[];
  verifiedPayments?: Payment[];
  notifications?: Notification[];
  sentNotifications?: Notification[];

  // 🔥 NEW: Relations
  assignedRundowns?: Rundown[];
}

// Lead Types
export interface Lead {
  id: string;
  userId?: number | null;
  companyName?: string | null;
  picName: string;
  picPosition?: string | null;
  contact: string;
  email?: string | null;
  location?: string | null;
  clientType?: string | null;
  leadSource?: string | null;
  visitType?: string | null;
  destination?: string | null;
  estimatedPax?: number | null;
  estimatedDuration?: number | null;
  estimatedDate?: Date | string | null;
  specialRequest?: string | null;
  inquiryDate?: Date | string | null;
  proposalDate?: Date | string | null;
  packageName?: string | null;
  estimatedPrice?: number | null;
  proposalLink?: string | null;
  leadStatus?: LeadStatus | null;
  statusReason?: string | null;
  lastStatusUpdate?: Date | string | null;
  internalNotes?: string | null;
  nextActionDeadline?: Date | string | null;
  finalStatus?: DealStatus | null;
  finalReason?: string | null;
  finalDate?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  inquiries?: Inquiry[];
  user?: User | null;
}

// Inquiry Types
export interface Inquiry {
  id: string;
  leadId: string;
  salesId: number;
  companyName?: string | null;
  picName: string;
  picPosition?: string | null;
  contact: string;
  email?: string | null;
  location?: string | null;
  sourceProspect?: string | null;
  inquiryDate: Date | string;
  inquiryTime?: string | null;
  visitType?: string | null;
  destinations?: string | null;
  pax?: number | null;
  paxType?: string | null;
  durationDays?: number | null;
  durationNights?: number | null;
  departureEstimate?: Date | string | null;
  budgetPerPerson?: number | null;
  activities?: string | null;
  additionalNeeds?: string | null;
  statusLeads?: LeadStatus | null;
  statusInquiry?: DealStatus | null;
  internalNotes?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  paymentSummary?: string | null;

  // Relations
  additionalCosts: AdditionalCost[];
  consultantInquiries?: ConsultantInquiry[];
  costing?: Costing | null;
  financeReport?: FinanceReport | null;
  lead: Lead;
  sales: User;
  busTypes: InquiryBus[];
  hotelTypes: InquiryHotel[];
  carTypes: InquiryRentalCar[];
  restoTypes: InquiryResto[];
  touristSpotsTypes: InquiryTouristSpot[];
  invoiceAssignment?: InvoiceAssignment | null;
  payments: Payment[];
  paymentStatus?: PaymentStatus | null;
  rundown: Rundown[];
}

// Main Consultant Inquiry Type
export interface ConsultantInquiry {
  id: string;
  inquiryId: string;
  consultantId: number;
  status: ConsultantStatus;
  notes?: string | null;
  assignedAt: Date | string;
  updatedAt: Date | string;
  isComplete: boolean;

  // Relations
  inquiry: Inquiry;
  consultant: User;
}

// 🔥 NEW: Notification Type (for database model)
export interface DBNotification {
  id: string;
  userId: number; // Penerima
  senderId?: number | null; // Pengirim
  entityType: string; // 'PAYMENT', 'INVOICE', 'RUNDOWN', 'INQUIRY', 'LEAD', dll
  entityId: string; // ID dari entity terkait
  title: string;
  message: string;
  type: NotificationType;
  priority: PriorityLevel;
  actionRequired: boolean;
  actionType?: string | null;
  actionUrl?: string | null;
  metadata?: string | null; // JSON text
  isRead: boolean;
  isArchived: boolean;
  readAt?: Date | string | null;
  actionTakenAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;

  // Relations
  user: User;
  sender?: User | null;
}

// 🔥 NEW: Create Notification Parameters
export interface CreateNotificationParams {
  userId: number; // Penerima
  senderId?: number; // Pengirim (optional)
  entityType: string; // 'PAYMENT', 'INVOICE', 'RUNDOWN', dll
  entityId: string; // ID entity
  title: string;
  message: string;
  type: NotificationType;
  priority?: PriorityLevel;
  actionRequired?: boolean;
  actionType?: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

// 🔥 NEW: Assignment Types
export interface RundownAssignment {
  rundownId: string;
  inquiryId: string;
  title?: string | null;
  ownerId: number;
  ownerName: string;
  consultantId: number;
  consultantName: string;
  assignmentStatus: AssignmentStatus;
  assignedAt?: Date | string | null;
  notes?: string | null;
  companyName?: string | null;
  picName: string;
  destinations?: string | null;
  pax?: number | null;
  durationDays?: number | null;
}

// 🔥 NEW: Filter Types for Assignment Rundown
export interface AssignmentRundownFilter {
  status?: 'all' | 'locked' | 'draft';
  assignmentStatus?: 'all' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISED' | 'not_sent';
  consultantId?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// 🔥 NEW: Assignment API Response
export interface AssignmentRundownResponse {
  success: boolean;
  data?: {
    rundowns: Rundown[];
    consultants?: User[];
    owners?: User[];
    pagination: {
      page: number;
      limit: number;
      totalCount: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
    summary: {
      totalLocked: number;
      totalDraft: number;
      totalPending: number;
      totalApproved: number;
      totalRejected: number;
      totalRevised: number;
      totalNotSent: number;
      total: number;
    };
  };
  error?: string;
  message?: string;
}

// 🔥 NEW: Available Rundowns for Assignment
export interface AvailableRundown {
  id: string;
  inquiryId: string;
  inquiry: {
    lead?: {
      companyName?: string | null;
      picName: string;
    } | null;
    visitType?: string | null;
    destinations?: string | null;
    pax?: number | null;
    durationDays?: number | null;
    durationNights?: number | null;
  };
  consultant?: {
    id: number;
    fullname: string;
  } | null;
  title?: string | null;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  details?: any;
}

// Filter Types
export interface InquiryFilter {
  status?: string;
  search?: string;
  isComplete?: boolean;
  dateFrom?: string;
  dateTo?: string;
}

// Statistics Types
export interface ConsultantStats {
  total: number;
  inProgress: number;
  incomplete: number;
  completed: number;
  received: number;
  completionRate: number;
  progressRate: number;
}

// Pusher Event Types
export interface PusherInquiryEvent {
  id: string;
  inquiryId: string;
  consultantId: number;
  status: ConsultantStatus;
  notes?: string | null;
  isComplete: boolean;
  inquiry: {
    id: string;
    companyName?: string | null;
    picName: string;
    destinations?: string | null;
    lead?: {
      companyName?: string | null;
    } | null;
    sales: {
      fullname: string;
    };
  };
}

// Dashboard KPI Types
export interface DashboardKPI {
  title: string;
  value: string | number;
  icon: 'users' | 'fileText' | 'checkCircle' | 'dollarSign' | string;
  color: 'blue' | 'green' | 'purple' | 'orange' | string;
  trend: string;
  trendType: 'up' | 'down' | 'neutral';
}

// Form Types for UI
export interface InquiryFormData {
  inquiryDate: string;
  inquiryTime: string;
  visitType: string;
  destinations: string;
  pax: string;
  paxType: string;
  durationDays: string;
  durationNights: string;
  departureEstimate: string;
  budgetPerPerson: string;
  selectedHotels: Hotel[];
  selectedBuses: Bus[];
  selectedCars: RentalCar[];
  selectedRestos: Resto[];
  selectedTouristSpots: TouristSpot[];
  activities: string;
  additionalNeeds: string;
  internalNotes: string;
}

// Modal Props Types
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  onSave?: (data: any) => Promise<void>;
  onConfirm?: () => Promise<void> | void;
  onAssigned?: () => void;
}

// Table Column Types
export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

// Form Field Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'tel' | 'date' | 'time' | 'textarea' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  validation?: RegExp;
  errorMessage?: string;
}

// Chart Data Types
export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

// Notification Types (UI)
export interface UINotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date | string;
  read: boolean;
}

// File Upload Types
export interface UploadedFile {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: Date | string;
}

// 🔥 NEW: Owner Assignment Action Types
export interface OwnerAssignmentAction {
  action: 'assign' | 'updateStatus' | 'bulkUpdate';
  rundownId?: string;
  rundownIds?: string[];
  ownerId?: number;
  status?: AssignmentStatus;
  notes?: string;
}

// 🔥 NEW: Consultant Assignment Action Types
export interface ConsultantAssignmentAction {
  action: 'assign' | 'create' | 'update';
  inquiryId?: string;
  ownerId?: number;
  consultantId?: number;
  title?: string;
  notes?: string;
  days?: any[];
  status?: AssignmentStatus;
}
