create extension if not exists pgcrypto;
create type public.profile_role as enum ('customer','admin');
create type public.order_status as enum ('pending','processing','shipped','delivered','cancelled');
create type public.payment_status as enum ('pending','paid','failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '', email text not null default '', avatar_url text,
  role public.profile_role not null default 'customer', created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  description text not null default '', price numeric(10,2) not null check(price>=0), compare_at_price numeric(10,2) check(compare_at_price>=0),
  category text not null default 'Keychains', stock integer not null default 0 check(stock>=0), material text not null default 'Acrylic',
  default_color text not null default '#a78bfa', colors jsonb not null default '[]'::jsonb,
  image_url text not null default '/products/dizi-lime.jpg', is_featured boolean not null default false, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(), order_number text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null, customer_email text not null, shipping_address jsonb not null,
  total_amount numeric(10,2) not null check(total_amount>=0), discount_amount numeric(10,2) not null default 0 check(discount_amount>=0), shipping_amount numeric(10,2) not null default 0 check(shipping_amount>=0), coupon_code text,
  status public.order_status not null default 'pending', payment_status public.payment_status not null default 'pending', payment_method text not null default 'mock',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, product_name text not null, selected_color text not null,
  custom_text text, quantity integer not null check(quantity>0), unit_price numeric(10,2) not null check(unit_price>=0)
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check(rating between 1 and 5), comment text not null check(length(comment) between 3 and 1200),
  created_at timestamptz not null default now(), unique(product_id,user_id)
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
create index products_active_created on public.products(is_active,created_at desc);
create index orders_user_created on public.orders(user_id,created_at desc);
create index order_items_order on public.order_items(order_id);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,full_name,email,avatar_url) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',''),coalesce(new.email,''),new.raw_user_meta_data->>'avatar_url') on conflict(id) do nothing;
 return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
create policy "profiles own or admin read" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update(full_name,email,avatar_url) on public.profiles to authenticated;
create policy "public active products" on public.products for select using(is_active or public.is_admin());
create policy "admins manage products" on public.products for all using(public.is_admin()) with check(public.is_admin());
create policy "owners and admins read orders" on public.orders for select using(user_id=auth.uid() or public.is_admin());
create policy "admins manage orders" on public.orders for update using(public.is_admin()) with check(public.is_admin());
create policy "owners and admins read order items" on public.order_items for select using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
create policy "public read reviews" on public.reviews for select using(true);
create policy "signed in create own review" on public.reviews for insert with check(user_id=auth.uid());
create policy "author or admin update review" on public.reviews for update using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy "public read product images" on storage.objects for select using(bucket_id='product-images');
create policy "admins upload product images" on storage.objects for insert to authenticated with check(bucket_id='product-images' and public.is_admin());
create policy "admins update product images" on storage.objects for update to authenticated using(bucket_id='product-images' and public.is_admin()) with check(bucket_id='product-images' and public.is_admin());
create policy "admins delete product images" on storage.objects for delete to authenticated using(bucket_id='product-images' and public.is_admin());

create or replace function public.admin_dashboard_metrics()
returns table(total_orders bigint,total_revenue numeric,active_products bigint,low_stock bigint)
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 return query select
   (select count(*) from public.orders),
   (select coalesce(sum(total_amount),0) from public.orders where payment_status='paid'),
   (select count(*) from public.products where is_active),
   (select count(*) from public.products where is_active and stock<5);
end $$;

create or replace function public.admin_revenue_history(p_days integer default 14)
returns table(day date,revenue numeric,paid_orders bigint)
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 if p_days<1 or p_days>90 then raise exception 'Invalid range'; end if;
 return query select dates.day::date,
   coalesce(sum(o.total_amount) filter(where o.payment_status='paid'),0)::numeric,
   count(o.id) filter(where o.payment_status='paid')::bigint
 from generate_series(current_date-(p_days-1),current_date,interval '1 day') as dates(day)
 left join public.orders o on o.created_at>=dates.day and o.created_at<dates.day+interval '1 day'
 group by dates.day order by dates.day;
end $$;
revoke all on function public.admin_dashboard_metrics() from public,anon;
revoke all on function public.admin_revenue_history(integer) from public,anon;
grant execute on function public.admin_dashboard_metrics() to authenticated;
grant execute on function public.admin_revenue_history(integer) to authenticated;

create or replace function public.create_order(p_customer_name text,p_customer_email text,p_shipping jsonb,p_items jsonb,p_payment_method text default 'mock',p_coupon_code text default null)
returns table(order_number text,total_amount numeric) language plpgsql security definer set search_path=public as $$
declare v_order_id uuid; v_number text; v_total numeric(10,2):=0; v_discount numeric(10,2):=0; v_shipping numeric(10,2):=0; v_coupon text; v_item jsonb; v_product public.products%rowtype; v_qty integer; v_color text; v_custom text; v_product_id text;
begin
 if length(trim(p_customer_name))<2 or length(trim(p_customer_email))<5 or jsonb_typeof(p_shipping)<>'object' then raise exception 'Invalid customer details'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>30 then raise exception 'Invalid cart'; end if;
 if p_payment_method not in ('mock','upi','card') then raise exception 'Invalid payment method'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
   v_qty := (v_item->>'quantity')::integer;
   if v_qty<1 or v_qty>20 then raise exception 'Invalid quantity'; end if;
 end loop;
 for v_product_id in select distinct value->>'product_id' from jsonb_array_elements(p_items) order by 1 loop
   select * into v_product from public.products where id=v_product_id::uuid and is_active for update;
   if not found then raise exception 'Product unavailable'; end if;
   select sum((value->>'quantity')::integer)::integer into v_qty from jsonb_array_elements(p_items) where value->>'product_id'=v_product_id;
   if v_product.stock<v_qty then raise exception 'Product unavailable or out of stock'; end if;
   v_total := v_total + v_product.price*v_qty;
 end loop;
 v_coupon := upper(trim(coalesce(p_coupon_code,'')));
 if v_coupon<>'' and v_coupon<>'KEY10' then raise exception 'Invalid coupon'; end if;
 if v_coupon='KEY10' then v_discount := round(v_total*.10,2); end if;
 v_total := v_total-v_discount;
 if v_total<999 then v_shipping:=79; end if;
 v_total := v_total+v_shipping;
 v_number := 'DK-'||upper(substr(encode(gen_random_bytes(5),'hex'),1,10));
 insert into public.orders(order_number,user_id,customer_name,customer_email,shipping_address,total_amount,discount_amount,shipping_amount,coupon_code,payment_method)
 values(v_number,auth.uid(),trim(p_customer_name),lower(trim(p_customer_email)),p_shipping,v_total,v_discount,v_shipping,nullif(v_coupon,''),p_payment_method) returning id into v_order_id;
 for v_item in select value from jsonb_array_elements(p_items) loop
   v_qty := (v_item->>'quantity')::integer; select * into v_product from public.products where id=(v_item->>'product_id')::uuid for update;
   v_color := left(coalesce(v_item->>'selected_color',v_product.default_color),40); v_custom := left(coalesce(v_item->>'custom_text',''),80);
   insert into public.order_items(order_id,product_id,product_name,selected_color,custom_text,quantity,unit_price)
   values(v_order_id,v_product.id,v_product.name,v_color,nullif(v_custom,''),v_qty,v_product.price);
   update public.products set stock=stock-v_qty,updated_at=now() where id=v_product.id;
 end loop;
 return query select v_number,v_total;
end $$;
grant execute on function public.create_order(text,text,jsonb,jsonb,text,text) to anon,authenticated;
