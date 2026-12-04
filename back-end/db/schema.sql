-- Enjoy-Mart PostgreSQL schema. Safe to run many times: the server applies it on every start.

CREATE TABLE IF NOT EXISTS meta (
  key   text PRIMARY KEY,
  value text NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  seq       bigint GENERATED ALWAYS AS IDENTITY,
  id        text PRIMARY KEY,
  name      text NOT NULL,
  badge     text,
  subgroups jsonb NOT NULL DEFAULT '[]',
  extra     jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS products (
  seq            bigint GENERATED ALWAYS AS IDENTITY,
  id             text PRIMARY KEY,
  sku            text NOT NULL UNIQUE,
  name           text NOT NULL,
  brand          text,
  category       text NOT NULL,
  description    text,
  price          numeric(12,2) NOT NULL CHECK (price >= 0),
  original_price numeric(12,2) CHECK (original_price >= 0),
  rating         numeric(3,2) CHECK (rating BETWEEN 0 AND 5),
  reviews        integer CHECK (reviews >= 0),
  badge          text,
  sales_count    text,
  image          text NOT NULL,
  is_featured    boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  features       jsonb NOT NULL DEFAULT '[]',
  stock          integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  extra          jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);

CREATE TABLE IF NOT EXISTS deals (
  seq              bigint GENERATED ALWAYS AS IDENTITY,
  id               text PRIMARY KEY,
  name             text NOT NULL,
  category         text,
  original_price   numeric(12,2),
  discount_price   numeric(12,2),
  discount_percent integer,
  claimed_percent  integer,
  image            text,
  extra            jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS users (
  seq           bigint GENERATED ALWAYS AS IDENTITY,
  id            text PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  role          text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  seq               bigint GENERATED ALWAYS AS IDENTITY,
  id                text PRIMARY KEY,
  access_token_hash text NOT NULL,
  user_id           text REFERENCES users (id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  status            text NOT NULL CHECK (status IN ('Processing', 'In Transit', 'Delivered', 'Cancelled')),
  payment_status    text NOT NULL CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  email             text NOT NULL,
  name              text,
  shipping_address  text NOT NULL,
  payment_method    text NOT NULL,
  promo_code        text,
  currency          text NOT NULL DEFAULT 'USD',
  subtotal          numeric(12,2) NOT NULL,
  discount          numeric(12,2) NOT NULL DEFAULT 0,
  shipping          numeric(12,2) NOT NULL DEFAULT 0,
  tax               numeric(12,2) NOT NULL DEFAULT 0,
  total             numeric(12,2) NOT NULL,
  extra             jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id);
CREATE INDEX IF NOT EXISTS orders_email_idx ON orders (email);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

-- A copy of the product as it was sold, so later price edits never change old orders.
CREATE TABLE IF NOT EXISTS order_items (
  order_id   text NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  line_no    integer NOT NULL,
  product_id text NOT NULL,
  name       text NOT NULL,
  image      text,
  price      numeric(12,2) NOT NULL,
  quantity   integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, line_no)
);

-- Only the SHA-256 hash of the session token is stored.
CREATE TABLE IF NOT EXISTS sessions (
  seq        bigint GENERATED ALWAYS AS IDENTITY,
  id         text PRIMARY KEY,
  user_id    text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  ip         text,
  user_agent text
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions (expires_at);

CREATE TABLE IF NOT EXISTS audit_log (
  seq      bigint GENERATED ALWAYS AS IDENTITY,
  id       text PRIMARY KEY,
  at       timestamptz NOT NULL,
  actor_id text,
  actor    text,
  action   text NOT NULL,
  target   text,
  detail   text,
  ip       text
);

CREATE TABLE IF NOT EXISTS messages (
  seq        bigint GENERATED ALWAYS AS IDENTITY,
  id         text PRIMARY KEY,
  name       text NOT NULL,
  email      text NOT NULL,
  subject    text NOT NULL,
  message    text NOT NULL,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_status_idx ON messages (status);

CREATE TABLE IF NOT EXISTS reviews (
  seq               bigint GENERATED ALWAYS AS IDENTITY,
  id                text PRIMARY KEY,
  user_id           text REFERENCES users (id) ON DELETE SET NULL,
  client_name       text NOT NULL,
  product_id        text NOT NULL,
  product_name      text NOT NULL,
  rating            integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment           text NOT NULL,
  date              text NOT NULL,
  verified_purchase boolean NOT NULL DEFAULT false,
  status            text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Published', 'Pending', 'Flagged'))
);
CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews (product_id);
CREATE UNIQUE INDEX IF NOT EXISTS reviews_one_per_user_idx ON reviews (user_id, product_id) WHERE user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS subscribers (
  seq        bigint GENERATED ALWAYS AS IDENTITY,
  email      text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
