import fs from 'fs';
import os from 'os';
import path from 'path';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabase';
import { INITIAL_PRODUCTS } from './catalog-data';
import { Inquiry, Order, Product, StoreSettings } from '@/types';

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'kpsports-data')
  : path.join(process.cwd(), '.data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

const DEFAULT_SETTINGS: StoreSettings = {
  announcementText: 'BULK ORDERS ONLY: MOQ 12 Pieces | 50% Advance Payment Required for Production',
  whatsappNumber: '919756293395',
  gstPercent: 18,
  advancePercent: 50,
  defaultMoq: 12,
};

function ensureLocalStore(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(PRODUCTS_FILE)) {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(INITIAL_PRODUCTS, null, 2));
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(INQUIRIES_FILE)) {
      fs.writeFileSync(INQUIRIES_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(SETTINGS_FILE)) {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2));
    }
    return true;
  } catch {
    return false;
  }
}

function readLocal<T>(filePath: string, fallback: T): T {
  if (!ensureLocalStore()) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(filePath: string, data: T): void {
  if (!ensureLocalStore()) return;
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch {
    // ignore read-only fs errors
  }
}

// ─────────────────────────────────────────
// Products
// ─────────────────────────────────────────
function mapSupabaseProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    category: (row.category as Product['category']) || 'cricket',
    basePrice: Number(row.base_price || 299),
    moq: Number(row.moq || 12),
    rating: Number(row.rating || 5),
    tag: String(row.tag || ''),
    image: String(row.image_url || ''),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    description: String(row.description || ''),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    fabrics: Array.isArray(row.fabrics) ? (row.fabrics as string[]) : [],
    collars: Array.isArray(row.collars) ? (row.collars as string[]) : [],
    isFeatured: Boolean(row.is_featured),
    isActive: row.is_active !== false,
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export async function listProducts(includeInactive = false): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let query = sb.from('products').select('*').order('created_at', { ascending: false });
      if (!includeInactive) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (!error && data) {
        if (data.length > 0) return data.map(mapSupabaseProduct);
        return includeInactive ? INITIAL_PRODUCTS : INITIAL_PRODUCTS.filter((p) => p.isActive !== false);
      }
    }
  }
  const local = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  return includeInactive ? local : local.filter((p) => p.isActive !== false);
}

export async function getProduct(idOrSlug: string): Promise<Product | null> {
  const all = await listProducts(true);
  return all.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function createProduct(input: Omit<Product, 'id' | 'slug' | 'createdAt'>): Promise<Product> {
  const slug = `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('products')
        .insert({
          slug,
          title: input.title,
          category: input.category,
          base_price: input.basePrice,
          moq: input.moq || 12,
          rating: input.rating || 5,
          tag: input.tag || '',
          image_url: input.image,
          gallery: input.gallery || [],
          description: input.description,
          features: input.features || [],
          fabrics: input.fabrics || ['160 GSM Micro-Dot Dry-Fit', '180 GSM Honeycomb Mesh'],
          collars: input.collars || ['Round Neck', 'V-Neck', 'Chinese Collar', 'Polo Collar'],
          is_featured: Boolean(input.isFeatured),
          is_active: input.isActive !== false,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapSupabaseProduct(data);
    }
  }

  const products = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  const created: Product = {
    ...input,
    id: `prod_${Date.now()}`,
    slug,
    moq: input.moq || 12,
    isActive: input.isActive !== false,
    createdAt: new Date().toISOString(),
  };
  products.unshift(created);
  writeLocal(PRODUCTS_FILE, products);
  return created;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.title !== undefined) dbPatch.title = patch.title;
      if (patch.category !== undefined) dbPatch.category = patch.category;
      if (patch.basePrice !== undefined) dbPatch.base_price = patch.basePrice;
      if (patch.moq !== undefined) dbPatch.moq = patch.moq;
      if (patch.rating !== undefined) dbPatch.rating = patch.rating;
      if (patch.tag !== undefined) dbPatch.tag = patch.tag;
      if (patch.image !== undefined) dbPatch.image_url = patch.image;
      if (patch.gallery !== undefined) dbPatch.gallery = patch.gallery;
      if (patch.description !== undefined) dbPatch.description = patch.description;
      if (patch.features !== undefined) dbPatch.features = patch.features;
      if (patch.isFeatured !== undefined) dbPatch.is_featured = patch.isFeatured;
      if (patch.isActive !== undefined) dbPatch.is_active = patch.isActive;

      const { data, error } = await sb.from('products').update(dbPatch).eq('id', id).select().single();
      if (!error && data) return mapSupabaseProduct(data);
    }
  }

  const products = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...patch };
  writeLocal(PRODUCTS_FILE, products);
  return products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('products').delete().eq('id', id);
      if (!error) return true;
    }
  }
  const products = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) return false;
  writeLocal(PRODUCTS_FILE, next);
  return true;
}

// ─────────────────────────────────────────
// Orders
// ─────────────────────────────────────────
function mapSupabaseOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    teamName: String(row.team_name || ''),
    shippingAddress: String(row.shipping_address),
    items: Array.isArray(row.items) ? (row.items as Order['items']) : [],
    subtotal: Number(row.subtotal),
    gst: Number(row.gst),
    grandTotal: Number(row.grand_total),
    amountPaid: Number(row.amount_paid),
    balanceDue: Number(row.balance_due),
    paymentId: String(row.payment_id),
    razorpayOrderId: String(row.razorpay_order_id || ''),
    paymentStatus: (row.payment_status as Order['paymentStatus']) || 'Advance Paid',
    productionStatus: (row.production_status as Order['productionStatus']) || 'Pending',
    adminNotes: String(row.admin_notes || ''),
    createdAt: String(row.created_at),
  };
}

export async function listOrders(): Promise<Order[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapSupabaseOrder);
    }
  }
  return readLocal<Order[]>(ORDERS_FILE, []);
}

export async function createOrder(input: Omit<Order, 'id' | 'createdAt'>): Promise<Order> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('orders')
        .insert({
          order_number: input.orderNumber,
          customer_name: input.customerName,
          customer_email: input.customerEmail,
          customer_phone: input.customerPhone,
          team_name: input.teamName || '',
          shipping_address: input.shippingAddress,
          items: input.items,
          subtotal: input.subtotal,
          gst: input.gst,
          grand_total: input.grandTotal,
          amount_paid: input.amountPaid,
          balance_due: input.balanceDue,
          payment_id: input.paymentId,
          razorpay_order_id: input.razorpayOrderId || '',
          payment_status: input.paymentStatus,
          production_status: input.productionStatus,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapSupabaseOrder(data);
    }
  }
  const orders = readLocal<Order[]>(ORDERS_FILE, []);
  const created: Order = {
    ...input,
    id: `ord_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  orders.unshift(created);
  writeLocal(ORDERS_FILE, orders);
  return created;
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.productionStatus !== undefined) dbPatch.production_status = patch.productionStatus;
      if (patch.paymentStatus !== undefined) dbPatch.payment_status = patch.paymentStatus;
      if (patch.adminNotes !== undefined) dbPatch.admin_notes = patch.adminNotes;
      const { data, error } = await sb.from('orders').update(dbPatch).eq('id', id).select().single();
      if (!error && data) return mapSupabaseOrder(data);
    }
  }
  const orders = readLocal<Order[]>(ORDERS_FILE, []);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...patch };
  writeLocal(ORDERS_FILE, orders);
  return orders[idx];
}

// ─────────────────────────────────────────
// Inquiries (Lead CRM)
// ─────────────────────────────────────────
export async function listInquiries(): Promise<Inquiry[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('inquiries').select('*').order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          email: String(r.email || ''),
          phone: String(r.phone),
          category: String(r.category),
          quantity: Number(r.quantity),
          message: String(r.message || ''),
          status: (r.status as Inquiry['status']) || 'New',
          adminNotes: String(r.admin_notes || ''),
          createdAt: String(r.created_at),
        }));
      }
    }
  }
  return readLocal<Inquiry[]>(INQUIRIES_FILE, []);
}

export async function createInquiry(input: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Promise<Inquiry> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('inquiries')
        .insert({
          name: input.name,
          email: input.email,
          phone: input.phone,
          category: input.category,
          quantity: input.quantity,
          message: input.message,
          status: 'New',
        })
        .select()
        .single();
      if (!error && data) {
        return {
          id: String(data.id),
          name: String(data.name),
          email: String(data.email || ''),
          phone: String(data.phone),
          category: String(data.category),
          quantity: Number(data.quantity),
          message: String(data.message || ''),
          status: 'New',
          createdAt: String(data.created_at),
        };
      }
    }
  }
  const list = readLocal<Inquiry[]>(INQUIRIES_FILE, []);
  const created: Inquiry = {
    ...input,
    id: `inq_${Date.now()}`,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  list.unshift(created);
  writeLocal(INQUIRIES_FILE, list);
  return created;
}

export async function updateInquiry(id: string, patch: Partial<Inquiry>): Promise<Inquiry | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const dbPatch: Record<string, unknown> = {};
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.adminNotes !== undefined) dbPatch.admin_notes = patch.adminNotes;
      const { data, error } = await sb.from('inquiries').update(dbPatch).eq('id', id).select().single();
      if (!error && data) {
        return {
          id: String(data.id),
          name: String(data.name),
          email: String(data.email || ''),
          phone: String(data.phone),
          category: String(data.category),
          quantity: Number(data.quantity),
          message: String(data.message || ''),
          status: data.status as Inquiry['status'],
          adminNotes: String(data.admin_notes || ''),
          createdAt: String(data.created_at),
        };
      }
    }
  }
  const list = readLocal<Inquiry[]>(INQUIRIES_FILE, []);
  const idx = list.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeLocal(INQUIRIES_FILE, list);
  return list[idx];
}

// ─────────────────────────────────────────
// Store Settings
// ─────────────────────────────────────────
export async function getStoreSettings(): Promise<StoreSettings> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('store_settings').select('*').eq('id', 1).single();
      if (!error && data) {
        return {
          announcementText: String(data.announcement_text),
          whatsappNumber: String(data.whatsapp_number),
          gstPercent: Number(data.gst_percent),
          advancePercent: Number(data.advance_percent),
          defaultMoq: Number(data.default_moq),
        };
      }
    }
  }
  return readLocal<StoreSettings>(SETTINGS_FILE, DEFAULT_SETTINGS);
}

export async function updateStoreSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const next = { ...current, ...patch };
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('store_settings').upsert({
        id: 1,
        announcement_text: next.announcementText,
        whatsapp_number: next.whatsappNumber,
        gst_percent: next.gstPercent,
        advance_percent: next.advancePercent,
        default_moq: next.defaultMoq,
        updated_at: new Date().toISOString(),
      });
    }
  }
  writeLocal(SETTINGS_FILE, next);
  return next;
}
