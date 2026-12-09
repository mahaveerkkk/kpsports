import fs from 'fs';
import os from 'os';
import path from 'path';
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

// Products
export async function listProducts(includeInactive = false): Promise<Product[]> {
  const local = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  return includeInactive ? local : local.filter((p) => p.isActive !== false);
}

export async function getProduct(idOrSlug: string): Promise<Product | null> {
  const all = await listProducts(true);
  return all.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function createProduct(input: Omit<Product, 'id' | 'slug' | 'createdAt'>): Promise<Product> {
  const slug = `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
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
  const products = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...patch };
  writeLocal(PRODUCTS_FILE, products);
  return products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = readLocal<Product[]>(PRODUCTS_FILE, INITIAL_PRODUCTS);
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) return false;
  writeLocal(PRODUCTS_FILE, next);
  return true;
}

// Orders
export async function listOrders(): Promise<Order[]> {
  return readLocal<Order[]>(ORDERS_FILE, []);
}

export async function createOrder(input: Omit<Order, 'id' | 'createdAt'>): Promise<Order> {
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
  const orders = readLocal<Order[]>(ORDERS_FILE, []);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...patch };
  writeLocal(ORDERS_FILE, orders);
  return orders[idx];
}

// Inquiries
export async function listInquiries(): Promise<Inquiry[]> {
  return readLocal<Inquiry[]>(INQUIRIES_FILE, []);
}

export async function createInquiry(input: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Promise<Inquiry> {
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
  const list = readLocal<Inquiry[]>(INQUIRIES_FILE, []);
  const idx = list.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeLocal(INQUIRIES_FILE, list);
  return list[idx];
}

// Settings
export async function getStoreSettings(): Promise<StoreSettings> {
  return readLocal<StoreSettings>(SETTINGS_FILE, DEFAULT_SETTINGS);
}

export async function updateStoreSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const next = { ...current, ...patch };
  writeLocal(SETTINGS_FILE, next);
  return next;
}
