create table if not exists owners (
  id integer generated always as identity primary key,
  email text not null unique,
  salt text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists restaurants (
  id integer generated always as identity primary key,
  owner_id integer not null references owners(id) on delete cascade,
  name text not null, cuisine text not null, category text not null default 'Other',
  description text not null default '', service text not null default 'Delivery & collection',
  delivery_fee numeric(10,2) not null default 0, minimum_order numeric(10,2) not null default 0,
  preparation_time text not null default '30–45 min', is_online integer not null default 1,
  opening_hours text not null default '[]', image text not null default '',
  address text not null default '', phone text not null default '', delivery_areas text not null default '',
  takes_bookings integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists menu_categories (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  name text not null, position integer not null default 0,
  unique (restaurant_id, name)
);
create table if not exists menu_items (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  name text not null, description text not null default '',
  price numeric(10,2) not null check (price >= 0), collection_price numeric(10,2),
  available integer not null default 1, category text not null default 'Main dishes',
  photo text not null default '', allergens text not null default '', position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists menu_items_restaurant_idx on menu_items(restaurant_id);
create table if not exists customers (
  id integer generated always as identity primary key,
  email text not null unique, name text not null,
  phone text not null default '', address text not null default '', postcode text not null default '',
  salt text not null, password_hash text not null, created_at timestamptz not null default now()
);
create table if not exists orders (
  id text primary key,
  restaurant_id integer not null references restaurants(id),
  customer_id integer references customers(id) on delete set null,
  customer_name text not null, phone text not null, address text not null default '',
  postcode text not null default '', notes text not null default '',
  items_json jsonb not null,
  subtotal numeric(10,2) not null, delivery_fee numeric(10,2) not null, total numeric(10,2) not null,
  discount numeric(10,2) not null default 0, promo_code text not null default '', offer_title text not null default '', offer_discount numeric(10,2) not null default 0,
  order_type text not null default 'Delivery', status text not null default 'New',
  created_at timestamptz not null default now()
);
create index if not exists orders_restaurant_idx on orders(restaurant_id, created_at);
create index if not exists orders_customer_idx on orders(customer_id);
create table if not exists reviews (
  id integer generated always as identity primary key,
  order_id text not null unique references orders(id) on delete cascade,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  customer_name text not null, rating integer not null check (rating between 1 and 5),
  comment text not null default '', reply text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists reviews_restaurant_idx on reviews(restaurant_id);
create table if not exists sessions (
  token_hash text primary key, kind text not null, user_id integer not null, expires bigint not null
);
create table if not exists images (
  name text primary key, content_type text not null, data bytea not null, created_at timestamptz not null default now()
);

create table if not exists reservations (
  id text primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  customer_id integer references customers(id) on delete set null,
  customer_name text not null, phone text not null,
  party_size integer not null check (party_size between 1 and 20),
  reserve_date text not null, reserve_time text not null,
  notes text not null default '', status text not null default 'Pending',
  created_at timestamptz not null default now()
);
create index if not exists reservations_restaurant_idx on reservations(restaurant_id, reserve_date);
create table if not exists promo_codes (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  code text not null, kind text not null check (kind in ('percent','amount')),
  value numeric(10,2) not null check (value > 0), min_order numeric(10,2) not null default 0,
  max_uses integer, uses integer not null default 0, expires_on text,
  active integer not null default 1, created_at timestamptz not null default now(),
  unique (restaurant_id, code)
);
create index if not exists promo_codes_restaurant_idx on promo_codes(restaurant_id);
create table if not exists offers (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  title text not null default '', kind text not null check (kind in ('percent','amount','free_delivery')),
  value numeric(10,2) not null default 0, min_order numeric(10,2) not null default 0,
  order_type text not null default 'Any' check (order_type in ('Any','Delivery','Collection')),
  starts_on text, ends_on text, active integer not null default 1, created_at timestamptz not null default now()
);
create index if not exists offers_restaurant_idx on offers(restaurant_id);
alter table restaurants add column if not exists paused_until timestamptz;
alter table restaurants add column if not exists last_order_mins integer not null default 0;
alter table restaurants add column if not exists area_fees text not null default '{}';
create table if not exists refunds (
  id integer generated always as identity primary key,
  order_id text not null references orders(id) on delete cascade,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists refunds_restaurant_idx on refunds(restaurant_id, created_at);
create index if not exists refunds_order_idx on refunds(order_id);
create table if not exists couriers (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  name text not null, phone text not null default '', active integer not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists couriers_restaurant_idx on couriers(restaurant_id);
create table if not exists support_requests (
  id integer generated always as identity primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  subject text not null, message text not null, status text not null default 'Open', reply text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists support_restaurant_idx on support_requests(restaurant_id, created_at);
alter table restaurants add column if not exists bag_fee numeric(10,2) not null default 0;
alter table restaurants add column if not exists bag_fee_for text not null default 'Any';
alter table restaurants add column if not exists business text not null default '{}';
alter table orders add column if not exists bag_fee numeric(10,2) not null default 0;
alter table orders add column if not exists courier_id integer references couriers(id) on delete set null;
create table if not exists shop_products (
  id integer generated always as identity primary key,
  name text not null, description text not null default '', category text not null default 'Packaging', unit text not null default 'pack',
  price numeric(10,2) not null check (price >= 0), min_qty integer not null default 1, active integer not null default 1, is_sample integer not null default 0,
  position integer not null default 0, created_at timestamptz not null default now()
);
create table if not exists shop_orders (
  id text primary key,
  restaurant_id integer not null references restaurants(id) on delete cascade,
  items_json jsonb not null, subtotal numeric(10,2) not null, notes text not null default '', status text not null default 'Requested',
  created_at timestamptz not null default now()
);
create index if not exists shop_orders_restaurant_idx on shop_orders(restaurant_id, created_at);
-- Sample products (is_sample = 1) with example prices. Replace them with your real catalogue.
insert into shop_products(name,description,category,unit,price,is_sample,position)
select * from (values
 ('Paper takeaway bags (medium)','Strong paper bags with handles, for takeaway and delivery orders.','Packaging','pack of 100',9.50,1,1),
 ('Takeaway food boxes (medium)','Leak-resistant boxes with a lid for hot meals.','Packaging','pack of 50',14.00,1,2),
 ('Sauce pots with lids (2 oz)','Small pots for dips and sauces.','Packaging','pack of 100',5.00,1,3),
 ('Wooden cutlery set','Fork, knife and napkin in one wrap.','Cutlery and napkins','pack of 200',16.00,1,4),
 ('Paper napkins','Plain white napkins.','Cutlery and napkins','pack of 500',6.50,1,5),
 ('Insulated delivery bag (large)','Keeps food warm on the way to the customer.','Delivery equipment','each',22.00,1,6),
 ('Receipt paper rolls (80 mm)','Thermal rolls for your receipt printer.','Equipment','pack of 10',12.00,1,7),
 ('Disposable gloves','Food-safe gloves, one size fits most.','Hygiene','box of 100',4.50,1,8)
) as v(name,description,category,unit,price,is_sample,position)
where not exists (select 1 from shop_products);

alter table orders add column if not exists payment_method text not null default 'Cash';
alter table orders add column if not exists scheduled_for timestamptz;
alter table menu_items add column if not exists variations text not null default '[]';
alter table menu_items add column if not exists option_groups text not null default '[]';
-- Payments: fees, statements, campaigns and the platform admin
create table if not exists platform_settings (key text primary key, value text not null default '');
create table if not exists admins (id integer generated always as identity primary key, email text not null unique, salt text not null, password_hash text not null, created_at timestamptz not null default now());
alter table restaurants add column if not exists commission_percent numeric(5,2);
alter table restaurants add column if not exists featured_until timestamptz;
create table if not exists charges (id integer generated always as identity primary key, restaurant_id integer not null references restaurants(id) on delete cascade, kind text not null default 'adjustment', description text not null default '', amount numeric(10,2) not null, created_by text not null default 'system', created_at timestamptz not null default now());
create index if not exists charges_restaurant_idx on charges(restaurant_id, created_at);
create table if not exists campaigns (id integer generated always as identity primary key, restaurant_id integer not null references restaurants(id) on delete cascade, kind text not null default 'featured', days integer not null, price numeric(10,2) not null, starts_at timestamptz not null, ends_at timestamptz not null, status text not null default 'Active', created_at timestamptz not null default now());
create table if not exists statement_status (restaurant_id integer not null references restaurants(id) on delete cascade, period_start date not null, status text not null default 'Unpaid', amount numeric(10,2), reference text not null default '', note text not null default '', paid_on date, updated_at timestamptz not null default now(), primary key (restaurant_id, period_start));
alter table reviews add column if not exists tags text not null default '[]';
-- Menu publishing: customers see the last published menu (item availability stays live)
create table if not exists menu_published (restaurant_id integer primary key references restaurants(id) on delete cascade, snapshot text not null default '{"categories":[],"items":[]}', published_at timestamptz);

-- Remove duplicate sample products created by earlier set-ups that re-ran this file on every start
delete from shop_products a using shop_products b where a.is_sample = 1 and b.is_sample = 1 and a.name = b.name and a.id > b.id;

-- Many restaurants per login: one email can own any number of restaurants
alter table restaurants drop constraint if exists restaurants_owner_id_key;
create index if not exists restaurants_owner_idx on restaurants(owner_id);
alter table sessions add column if not exists restaurant_id integer;
