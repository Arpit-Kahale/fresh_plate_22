
-- Create orders table for persistent order storage
CREATE TABLE public.orders (
  id TEXT NOT NULL PRIMARY KEY,
  table_id TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  total_amount NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Preparing', 'Ready', 'Served', 'Paid')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert orders (customers don't need login)
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);

-- Allow anyone to read orders (kitchen/status pages need this)
CREATE POLICY "Anyone can view orders" ON public.orders FOR SELECT USING (true);

-- Allow anyone to update order status (kitchen staff updates)
CREATE POLICY "Anyone can update orders" ON public.orders FOR UPDATE USING (true);

-- Index for fast table-based lookups
CREATE INDEX idx_orders_table_id ON public.orders(table_id);
CREATE INDEX idx_orders_status ON public.orders(status);

-- Enable realtime for live order updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
