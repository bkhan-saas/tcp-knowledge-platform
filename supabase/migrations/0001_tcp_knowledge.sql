create extension if not exists vector;
create extension if not exists pg_trgm;

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null,
  external_id text, help_url text, is_active boolean default true,
  created_at timestamptz default now());

create table modules (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  slug text not null, name text not null, external_id text, sort_order int default 0,
  unique (product_id, slug));

create table features (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references modules(id) on delete cascade,
  slug text not null, name text not null, unique (module_id, slug));

create table sub_features (
  id uuid primary key default gen_random_uuid(),
  feature_id uuid not null references features(id) on delete cascade,
  slug text not null, name text not null, unique (feature_id, slug));

create type content_type as enum
  ('help_guide','how_to','public_article','release_note','faq','resolved_ticket','policy');
create type audience as enum ('customer','internal','both');

create table articles (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id), module_id uuid references modules(id),
  feature_id uuid references features(id), sub_feature_id uuid references sub_features(id),
  source_url text, title text not null, body text not null, summary text,
  content_type content_type default 'help_guide', audience audience default 'customer',
  version text, freshness numeric(4,3) default 1.0, quality numeric(4,3) default 0.8,
  status text default 'published', updated_at timestamptz default now(),
  created_at timestamptz default now());
create index on articles (product_id, module_id, feature_id);

create table article_chunks (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles(id) on delete cascade,
  product_id uuid, module_id uuid, feature_id uuid, sub_feature_id uuid,
  chunk_index int not null, content text not null, taxonomy_path text,
  embedding vector(1536), created_at timestamptz default now());
create index on article_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index on article_chunks (product_id, module_id);

create type channel as enum ('chat','email','phone');
create type inquiry_status as enum
  ('received','routing','retrieving','reasoning','resolved','escalated','closed');

create table inquiries (
  id uuid primary key default gen_random_uuid(),
  sf_case_id text, channel channel not null, customer_ref text, subject text,
  body text not null, product_id uuid references products(id),
  module_id uuid references modules(id), status inquiry_status default 'received',
  created_at timestamptz default now());

create table resolutions (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references inquiries(id) on delete cascade,
  agent_id text, answer text, confidence numeric(4,3),
  cited_chunk_ids uuid[], model text, auto_sent boolean default false,
  created_at timestamptz default now());

create table escalations (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references inquiries(id) on delete cascade,
  reason text, confidence numeric(4,3), assigned_to text,
  resolved boolean default false, created_at timestamptz default now());

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  actor text, action text, entity text, entity_id uuid, meta jsonb,
  created_at timestamptz default now());

create table agent_settings (
  id uuid primary key default gen_random_uuid(),
  agent_key text unique not null, display_name text, model text,
  confidence_threshold numeric(4,3) default 0.75, requires_approval boolean default false,
  product_scope uuid[], is_active boolean default true);

create type connector_kind as enum ('simulator','salesforce');
create type connector_state as enum ('disconnected','testing','connected','error');

create table connections (
  id uuid primary key default gen_random_uuid(),
  kind connector_kind not null, display_name text,
  state connector_state default 'disconnected', is_active boolean default false,
  config jsonb default '{}'::jsonb, secret_ref text,
  last_tested_at timestamptz, last_error text, created_at timestamptz default now());

create or replace function match_chunks(
  query_embedding vector(1536), p_product uuid default null,
  p_module uuid default null, match_count int default 6)
returns table (chunk_id uuid, article_id uuid, content text,
  taxonomy_path text, similarity float)
language sql stable as $$
  select c.id, c.article_id, c.content, c.taxonomy_path,
         1 - (c.embedding <=> query_embedding) as similarity
  from article_chunks c
  where (p_product is null or c.product_id = p_product)
    and (p_module is null or c.module_id = p_module)
  order by c.embedding <=> query_embedding limit match_count; $$;

alter table inquiries enable row level security;
alter table resolutions enable row level security;
alter table escalations enable row level security;
alter table articles enable row level security;
