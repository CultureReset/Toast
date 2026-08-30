export type Role =
  | 'OWNER'
  | 'ADMIN'
  | 'MANAGER'
  | 'SERVER'
  | 'BARTENDER'
  | 'KITCHEN'
  | 'CASHIER'
  | 'READ_ONLY';

export type OrderStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'SENT'
  | 'IN_PROGRESS'
  | 'READY'
  | 'COMPLETED'
  | 'CANCELED'
  | 'REFUNDED';

export type OrderChannel = 'POS' | 'ONLINE' | 'KIOSK' | 'MOBILE_APP' | 'PHONE' | 'THIRD_PARTY' | 'CATERING';
export type OrderType = 'DINE_IN' | 'TAKEOUT' | 'DELIVERY' | 'CURBSIDE' | 'DRIVE_THRU';
export type PaymentMethod = 'CARD' | 'CASH' | 'GIFT_CARD' | 'HOUSE_ACCOUNT' | 'EXTERNAL' | 'OTHER';
export type ItemStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'HIDDEN';
export type TableStatus = 'AVAILABLE' | 'SEATED' | 'DIRTY' | 'RESERVED' | 'OUT_OF_SERVICE';

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  status: string;
  serviceModel: string;
  role?: Role;
  description?: string | null;
  logoUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  timezone: string;
  currency: string;
  onlineOrderingEnabled?: boolean;
  deliveryEnabled?: boolean;
  curbsideEnabled?: boolean;
  tippingEnabled?: boolean;
  defaultPrepMinutes?: number;
  deliveryFeeCents?: number;
  deliveryMinimumCents?: number;
  autoGratuityPercent?: number | null;
  autoGratuityPartySize?: number | null;
  hours?: BusinessHour[];
}

export interface BusinessHour {
  id: string;
  dayOfWeek: number;
  opensAt: string;
  closesAt: string;
  isClosed: boolean;
}

export interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  avatarUrl?: string | null;
  jobTitle?: string | null;
  organizationId: string;
  organization: { id: string; name: string; slug: string; currency: string; timezone: string };
  restaurants: Restaurant[];
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  jobTitle?: string | null;
  hourlyRateCents?: number | null;
  avatarUrl?: string | null;
  isActive: boolean;
  role: Role;
  lastLoginAt?: string | null;
  joinedAt?: string;
}

export interface Modifier {
  id: string;
  name: string;
  priceCents: number;
  isDefault: boolean;
  status: ItemStatus;
}

export interface ModifierGroup {
  id: string;
  name: string;
  minSelections: number;
  maxSelections: number;
  isRequired: boolean;
  modifiers: Modifier[];
  _count?: { menuItems: number };
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  priceCents: number;
  costCents?: number | null;
  imageUrl?: string | null;
  calories?: number | null;
  status: ItemStatus;
  popular: boolean;
  isTaxable: boolean;
  allergens: string[];
  tags: string[];
  position: number;
  menuGroup?: { id: string; name: string; menu?: { id: string; name: string } };
  modifierGroups?: { modifierGroup: ModifierGroup }[];
}

export interface MenuGroup {
  id: string;
  name: string;
  description?: string | null;
  position: number;
  isActive: boolean;
  items: MenuItem[];
}

export interface Menu {
  id: string;
  name: string;
  description?: string | null;
  position: number;
  isActive: boolean;
  availableFrom?: string | null;
  availableTo?: string | null;
  groups: MenuGroup[];
}

export interface OrderItemModifier {
  id: string;
  name: string;
  priceCents: number;
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  modifiersCents: number;
  taxCents: number;
  totalCents: number;
  notes?: string | null;
  seatNumber?: number | null;
  voided: boolean;
  sentAt?: string | null;
  modifiers: OrderItemModifier[];
}

export interface Payment {
  id: string;
  method: PaymentMethod;
  status: string;
  amountCents: number;
  tipCents: number;
  refundedCents: number;
  cardBrand?: string | null;
  cardLast4?: string | null;
  reference: string;
  processedAt: string;
  refunds?: { id: string; amountCents: number; reason?: string | null; createdAt: string }[];
  order?: { id: string; orderNumber: number; type: OrderType; channel: OrderChannel; guestName?: string | null };
}

export interface Order {
  id: string;
  orderNumber: number;
  channel: OrderChannel;
  type: OrderType;
  status: OrderStatus;
  fulfillment: string;
  guestCount: number;
  guestName?: string | null;
  guestPhone?: string | null;
  guestEmail?: string | null;
  notes?: string | null;
  subtotalCents: number;
  discountCents: number;
  serviceChargeCents: number;
  taxCents: number;
  tipCents: number;
  totalCents: number;
  paidCents: number;
  refundedCents: number;
  openedAt: string;
  closedAt?: string | null;
  createdAt: string;
  items: OrderItem[];
  payments: Payment[];
  discounts: { id: string; name: string; amountCents: number }[];
  table?: { id: string; name: string; seats: number } | null;
  server?: { id: string; firstName: string; lastName: string } | null;
  customer?: { id: string; firstName: string; lastName: string; email?: string | null } | null;
  diningOption?: { id: string; name: string; orderType: OrderType } | null;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  loyaltyPoints: number;
  totalSpentCents: number;
  visitCount: number;
  marketingOptIn: boolean;
  notes?: string | null;
  lastVisitAt?: string | null;
  createdAt: string;
  orders?: Pick<Order, 'id' | 'orderNumber' | 'totalCents' | 'status' | 'type' | 'createdAt'>[];
}

export interface RestaurantTable {
  id: string;
  name: string;
  seats: number;
  status: TableStatus;
  posX: number;
  posY: number;
  shape: string;
  sectionId?: string | null;
  openOrder?: {
    id: string;
    orderNumber: number;
    totalCents: number;
    guestCount: number;
    openedAt: string;
    server?: { firstName: string; lastName: string } | null;
  } | null;
}

export interface Section {
  id: string;
  name: string;
  position: number;
}

export interface TimeEntry {
  id: string;
  status: string;
  clockInAt: string;
  clockOutAt?: string | null;
  breakMinutes: number;
  jobTitle?: string | null;
  hourlyRateCents?: number | null;
  declaredTipsCents: number;
  hours: number;
  laborCostCents: number;
  user: { id: string; firstName: string; lastName: string; avatarUrl?: string | null; jobTitle?: string | null };
}

export interface InventoryItem {
  id: string;
  name: string;
  sku?: string | null;
  unit: string;
  quantityOnHand: number;
  parLevel: number;
  reorderPoint: number;
  unitCostCents: number;
  vendor?: { id: string; name: string } | null;
}

export interface Vendor {
  id: string;
  name: string;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  _count?: { inventoryItems: number; purchaseOrders: number };
}

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  subject?: string | null;
  body?: string | null;
  status: string;
  audience: string;
  scheduledFor?: string | null;
  sentAt?: string | null;
  recipients: number;
  opens: number;
  clicks: number;
  revenueCents: number;
  createdAt: string;
}

export interface GiftCard {
  id: string;
  code: string;
  balanceCents: number;
  initialCents: number;
  isActive: boolean;
  createdAt: string;
  customer?: { id: string; firstName: string; lastName: string; email?: string | null } | null;
}

export interface Device {
  id: string;
  name: string;
  type: string;
  status: string;
  serialNumber?: string | null;
  lastSeenAt?: string | null;
}

export interface TaxRate { id: string; name: string; ratePercent: number; isDefault: boolean }
export interface DiningOption { id: string; name: string; orderType: OrderType; isDefault: boolean; isActive: boolean }
export interface Discount {
  id: string;
  name: string;
  code?: string | null;
  type: 'PERCENT' | 'FIXED_AMOUNT';
  scope: 'CHECK' | 'ITEM';
  amount: number;
  isActive: boolean;
  requiresManager: boolean;
}
export interface ServiceCharge {
  id: string;
  name: string;
  percent?: number | null;
  amountCents?: number | null;
  isTaxable: boolean;
  isGratuity: boolean;
  isActive: boolean;
}

export interface SettingsBundle {
  taxRates: TaxRate[];
  diningOptions: DiningOption[];
  discounts: Discount[];
  serviceCharges: ServiceCharge[];
  hours: BusinessHour[];
}

export interface ReportOverview {
  range: { from: string; to: string };
  grossSalesCents: number;
  netSalesCents: number;
  taxCents: number;
  tipsCents: number;
  discountsCents: number;
  orderCount: number;
  guestCount: number;
  averageCheckCents: number;
  openOrders: number;
  totalGuests: number;
  staffOnShift: number;
  salesChangePercent: number | null;
  orderChangePercent: number | null;
  topItems: { name: string; quantity: number; salesCents: number }[];
}

export interface PageMeta {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}
