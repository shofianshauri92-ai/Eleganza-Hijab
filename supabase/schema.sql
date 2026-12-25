-- =============================================================================
-- Eleganza Hijab - Skema Database Supabase / PostgreSQL
-- Siap dijalankan di Supabase SQL Editor untuk migrasi dari mock/localStorage
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Produk
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (
    category in (
      'Hijab Segi Empat',
      'Pashmina',
      'Bergo/Instan',
      'Gamis',
      'Tunik',
      'Kemeja',
      'Paket Bundling'
    )
  ),
  price integer not null check (price >= 0),
  discount_price integer check (discount_price is null or discount_price >= 0),
  material text not null,
  description text not null,
  care_instructions text default '',
  badge text default '' check (badge in ('Best Seller', 'Promo', 'Stok Terbatas', 'Baru', '')),
  is_flash_sale boolean not null default false,
  flash_sale_sold integer not null default 0,
  flash_sale_quota integer not null default 0,
  sold_count integer not null default 0,
  rating numeric(2,1) not null default 5.0,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Varian Produk (Warna, Foto & Stok per Ukuran)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text not null,
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  stock_by_size jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id on public.product_variants(product_id);

-- 3. Banner Hero Promo
create table if not exists public.hero_banners (
  id uuid primary key default gen_random_uuid(),
  kicker text not null default '',
  title text not null,
  subtitle text not null default '',
  cta_label text not null default 'Belanja Sekarang',
  cta_href text not null default '/katalog',
  secondary_label text,
  secondary_href text,
  image_url text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Pengaturan Flash Sale
create table if not exists public.flash_sale_settings (
  id integer primary key check (id = 1),
  active boolean not null default true,
  title text not null default 'Flash Sale Hari Ini',
  subtitle text not null default '',
  ends_at timestamptz not null default (now() + interval '8 hours'),
  updated_at timestamptz not null default now()
);

-- 5. Kode Voucher & Kupon
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text not null default '',
  discount_type text not null check (discount_type in ('percent', 'nominal', 'shipping')),
  value integer not null check (value > 0),
  min_purchase integer not null default 0,
  max_discount integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Pesanan (Orders)
create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  whatsapp text not null,
  address text not null,
  courier text not null,
  payment_method text not null check (payment_method in ('Transfer Bank', 'QRIS', 'COD')),
  notes text,
  subtotal integer not null check (subtotal >= 0),
  bundle_discount integer not null default 0,
  voucher_code text,
  voucher_discount integer not null default 0,
  shipping_cost integer not null default 0,
  total integer not null check (total >= 0),
  status text not null default 'Menunggu Konfirmasi' check (
    status in ('Menunggu Konfirmasi', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan')
  ),
  created_at timestamptz not null default now()
);

-- 7. Item Pesanan
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  color_name text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- 8. Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.hero_banners enable row level security;
alter table public.flash_sale_settings enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Akses baca publik untuk katalog & promo aktif
create policy "Public read products" on public.products for select using (true);
create policy "Public read variants" on public.product_variants for select using (true);
create policy "Public read active banners" on public.hero_banners for select using (active = true);
create policy "Public read flash sale" on public.flash_sale_settings for select using (true);
create policy "Public read active vouchers" on public.vouchers for select using (active = true);

-- Pembeli dapat membuat pesanan baru tanpa login (checkout guest WA)
create policy "Public insert orders" on public.orders for insert with check (true);
create policy "Public insert order items" on public.order_items for insert with check (true);

-- Seed awal voucher & flash sale
insert into public.flash_sale_settings (id, active, title, subtitle, ends_at)
values (
  1,
  true,
  'Flash Sale Hari Ini',
  'Potongan spesial untuk koleksi pilihan sebelum stok dan waktu habis.',
  now() + interval '8 hours'
) on conflict (id) do nothing;

insert into public.vouchers (code, description, discount_type, value, min_purchase, max_discount, active)
values
  ('SELAMATDATANG', 'Diskon 10% khusus pembelian pertama pengunjung baru.', 'percent', 10, 50000, 50000, true),
  ('PROMO10', 'Potongan 10% untuk semua koleksi.', 'percent', 10, 100000, 40000, true),
  ('GRATISONGKIR', 'Subsidi ongkos kirim hingga Rp 20.000 seluruh Indonesia.', 'shipping', 20000, 150000, null, true),
  ('TERAKHIR50', 'Potongan langsung Rp 50.000 untuk belanja min. Rp 300.000.', 'nominal', 50000, 300000, null, true)
on conflict (code) do nothing;
