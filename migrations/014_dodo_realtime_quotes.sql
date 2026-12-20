-- One immutable, pre-payment snapshot per attempt. No address, checkout token,
-- or card data lives here. Existing orders are unchanged.
alter table public.orders add column if not exists dodo_realtime_quote jsonb;
comment on column public.orders.dodo_realtime_quote is
  'Service-role-written Dodo checkout quote. Written atomically with checkout_session_id before opening hosted checkout.';

-- Keep expired orders for audit, while releasing the existing pending-only
-- uniqueness guard. Apply the migration as a transaction.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'refunded', 'expired'));
