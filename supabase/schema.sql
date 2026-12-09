-- ============================================================
-- KP Sports — Supabase PostgreSQL Schema & Storage Setup
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  category text not null check (category in ('cricket', 'football', 'polo', 'activewear')),
  base_price numeric not null check (base_price > 0),
  moq integer not null default 12,
  rating numeric not null default 5 check (rating >= 1 and rating <= 5),
  tag text default '',
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  fabrics jsonb not null default '["160 GSM Micro-Dot Dry-Fit", "180 GSM Honeycomb Mesh", "200 GSM Pique Knit"]'::jsonb,
  collars jsonb not null default '["Round Neck", "V-Neck", "Chinese Collar", "Polo Collar"]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  team_name text default '',
  shipping_address text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null,
  gst numeric not null,
  grand_total numeric not null,
  amount_paid numeric not null,
  balance_due numeric not null,
  payment_id text not null,
  razorpay_order_id text default '',
  payment_status text not null default 'Advance Paid' check (payment_status in ('Pending', 'Advance Paid', 'Fully Paid', 'Failed')),
  production_status text not null default 'Pending' check (production_status in ('Pending', 'Design Approved', 'In Printing', 'Quality Check', 'Shipped', 'Delivered', 'Cancelled')),
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. BULK INQUIRIES (LEAD CRM) TABLE
create table if not exists public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text default '',
  phone text not null,
  category text not null,
  quantity integer not null default 12,
  message text default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Quoted', 'Converted', 'Archived')),
  admin_notes text default '',
  created_at timestamptz not null default now()
);

-- 4. STORE SETTINGS TABLE
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  announcement_text text not null default 'BULK ORDERS ONLY: MOQ 12 Pieces | 50% Advance Payment Required for Production',
  whatsapp_number text not null default '919756293395',
  gst_percent numeric not null default 18,
  advance_percent numeric not null default 50,
  default_moq integer not null default 12,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- 5. ROW LEVEL SECURITY (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
alter table public.store_settings enable row level security;

-- Public read access for active products & settings
create policy "Public can view active products"
  on public.products for select
  using (is_active = true);

create policy "Public can view store settings"
  on public.store_settings for select
  using (true);

-- Public can submit bulk inquiries
create policy "Public can create inquiries"
  on public.inquiries for insert
  with check (true);

-- Authenticated admin full access (service_role bypasses RLS automatically)
create policy "Authenticated admins manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins manage orders"
  on public.orders for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins manage inquiries"
  on public.inquiries for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins update settings"
  on public.store_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 6. STORAGE BUCKETS (Catalog Photos & Custom Sponsor Logos)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('custom-logos', 'custom-logos', true)
on conflict (id) do nothing;

create policy "Public read product-images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated upload product-images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Authenticated delete product-images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Public read custom-logos"
  on storage.objects for select
  using (bucket_id = 'custom-logos');

create policy "Public upload custom-logos"
  on storage.objects for insert
  with check (bucket_id = 'custom-logos');
