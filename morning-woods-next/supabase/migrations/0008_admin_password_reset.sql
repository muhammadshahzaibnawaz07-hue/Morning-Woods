-- One-time codes for the admin "Forgot password" flow.
-- Only the service role key can read or write this table (RLS is on and has no policies).

create table if not exists public.admin_password_reset_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null,
  reset_token_hash text,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  verified_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists admin_password_reset_codes_created_idx
  on public.admin_password_reset_codes (created_at desc);

alter table public.admin_password_reset_codes enable row level security;
