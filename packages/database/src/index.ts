/**
 * @toast/database
 *
 * Everything that touches PostgreSQL lives here: the schema, its migrations,
 * the seed, and the shared client. Application code imports from this package
 * and never reaches for `@prisma/client` directly, so the storage layer stays
 * swappable and there is exactly one connection pool.
 */
export { prisma } from './client';
export { seedStarterRestaurant } from './starter-config';

// Re-exported so consumers get the generated model types and enums without
// taking their own dependency on the Prisma package.
export {
  Prisma,
  Role,
  RestaurantStatus,
  ServiceModel,
  OrderChannel,
  OrderType,
  OrderStatus,
  FulfillmentStatus,
  PaymentMethod,
  PaymentStatus,
  DiscountType,
  DiscountScope,
  TableStatus,
  ItemStatus,
  TimeEntryStatus,
  DeviceType,
  DeviceStatus,
  CampaignStatus,
  PurchaseOrderStatus,
} from '@prisma/client';

export type {
  Organization,
  User,
  Membership,
  Restaurant,
  BusinessHour,
  Menu,
  MenuGroup,
  MenuItem,
  ModifierGroup,
  Modifier,
  TaxRate,
  DiningOption,
  Discount,
  ServiceCharge,
  Section,
  RestaurantTable,
  Customer,
  Reservation,
  Order,
  OrderItem,
  OrderItemModifier,
  Payment,
  Refund,
  TimeEntry,
  Vendor,
  InventoryItem,
  PurchaseOrder,
  Campaign,
  GiftCard,
  Device,
  AuditLog,
  Lead,
} from '@prisma/client';
