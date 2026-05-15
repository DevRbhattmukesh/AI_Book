CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES public.books(id),
  user_id UUID NOT NULL REFERENCES public.users(id),
  product_type product_type NOT NULL,
  amount_paise INT NOT NULL CHECK (amount_paise > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_provider payment_provider NOT NULL DEFAULT 'razorpay',
  provider_order_id TEXT,
  provider_payment_id TEXT,
  payment_status payment_status NOT NULL DEFAULT 'pending',
  fulfilment_status fulfilment_status NOT NULL DEFAULT 'none',
  shipping_name TEXT,
  shipping_phone TEXT,
  shipping_address_json JSONB,
  vendor_name TEXT,
  vendor_job_id TEXT,
  tracking_number TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_book_id ON public.orders(book_id);
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX idx_orders_fulfilment ON public.orders(fulfilment_status);
CREATE INDEX idx_orders_provider_order ON public.orders(provider_order_id);

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
