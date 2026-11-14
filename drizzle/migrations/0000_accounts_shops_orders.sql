-- shared updated_at helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- Profiles: one per signed-in user, holds saved details, cart and the self-chosen buyer/seller mode
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  phone text not null default '' check (char_length(phone) <= 15),
  village text not null default '' check (char_length(village) <= 100),
  mandal text not null default '' check (char_length(mandal) <= 60),
  pincode text not null default '' check (char_length(pincode) <= 6),
  lang text not null default 'en' check (lang in ('en','te')),
  active_role text not null default 'buyer' check (active_role in ('buyer','seller')),
  cart jsonb not null default '[]'::jsonb,
  compare jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 80))
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Shops: a seller's shop, publicly visible so buyers can find it
create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique,
  name text not null check (char_length(name) between 2 and 80),
  owner_name text not null check (char_length(owner_name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  license text not null default '' check (char_length(license) <= 40),
  street text not null default '' check (char_length(street) <= 120),
  village text not null check (char_length(village) between 1 and 80),
  mandal text not null check (char_length(mandal) between 1 and 60),
  district text not null check (char_length(district) between 1 and 60),
  state text not null check (state in ('Andhra Pradesh','Telangana')),
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  hours text not null default '' check (char_length(hours) <= 60),
  delivery_km integer not null default 0 check (delivery_km between 0 and 100),
  description text not null default '' check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.shops to anon;
grant select, insert, update, delete on public.shops to authenticated;
grant all on public.shops to service_role;
alter table public.shops enable row level security;
create policy "Anyone can view shops" on public.shops for select to anon, authenticated using (true);
create policy "Owners create their shop" on public.shops for insert to authenticated with check (auth.uid() = owner_id);
create policy "Owners update their shop" on public.shops for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Owners delete their shop" on public.shops for delete to authenticated using (auth.uid() = owner_id);
create trigger shops_touch before update on public.shops for each row execute function public.touch_updated_at();

-- Shop products: what a shop sells, at what price and how much is in stock
create table public.shop_products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id text not null check (char_length(product_id) between 1 and 60),
  price numeric(10,2) not null check (price > 0 and price < 1000000),
  stock integer not null default 0 check (stock between 0 and 1000000),
  updated_at timestamptz not null default now(),
  unique (shop_id, product_id)
);
grant select on public.shop_products to anon;
grant select, insert, update, delete on public.shop_products to authenticated;
grant all on public.shop_products to service_role;
alter table public.shop_products enable row level security;
create policy "Anyone can view shop products" on public.shop_products for select to anon, authenticated using (true);
create policy "Owners add products" on public.shop_products for insert to authenticated
  with check (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy "Owners update products" on public.shop_products for update to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy "Owners remove products" on public.shop_products for delete to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create trigger shop_products_touch before update on public.shop_products for each row execute function public.touch_updated_at();

-- Orders saved to a buyer's account
create table public.orders (
  user_id uuid not null,
  id text not null check (char_length(id) between 3 and 20),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
grant select, insert on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Users read own orders" on public.orders for select to authenticated using (auth.uid() = user_id);
create policy "Users save own orders" on public.orders for insert to authenticated with check (auth.uid() = user_id);