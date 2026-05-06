-- Stripe subscription state. Written exclusively by the webhook handler
-- (service role) so users cannot tamper with their own tier. Users can
-- only SELECT their own row (RLS below).
create table if not exists public.subscriptions (
  user_id              uuid references auth.users(id) on delete cascade primary key,
  stripe_customer_id   text unique not null,
  stripe_subscription_id text unique,
  status               text not null default 'inactive',
  current_period_end   timestamptz,
  updated_at           timestamptz default now()
);

alter table public.subscriptions enable row level security;

create policy "users can read own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);
