-- Book lifecycle status
CREATE TYPE book_status AS ENUM (
  'draft',
  'awaiting_auth',
  'submitted',
  'queued',
  'generating',
  'preview_ready',
  'payment_pending',
  'paid',
  'fulfilment_pending',
  'completed',
  'generation_failed',
  'cancelled'
);

-- Avatar style
CREATE TYPE avatar_style AS ENUM ('cartoon', 'realistic');

-- Image kinds
CREATE TYPE image_kind AS ENUM ('uploaded', 'processed', 'generated_page', 'cover');

-- Image input roles (what the uploaded photo shows)
CREATE TYPE image_input_role AS ENUM ('front_face', 'side_face', 'full_body', 'other');

-- Image processing status
CREATE TYPE image_status AS ENUM ('uploaded', 'validated', 'rejected', 'used', 'generated');

-- Product types
CREATE TYPE product_type AS ENUM ('ebook', 'hardcover');

-- Payment status
CREATE TYPE payment_status AS ENUM ('pending', 'authorized', 'paid', 'failed', 'refunded');

-- Fulfilment status
CREATE TYPE fulfilment_status AS ENUM (
  'none',
  'queued',
  'submitted_to_vendor',
  'accepted_by_vendor',
  'printing',
  'shipped',
  'delivered',
  'vendor_failed'
);

-- Payment provider
CREATE TYPE payment_provider AS ENUM ('razorpay');

-- Generation job type
CREATE TYPE job_type AS ENUM ('orchestrate_book', 'generate_page', 'compose_pdf');

-- Generation job status
CREATE TYPE job_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- User role
CREATE TYPE user_role AS ENUM ('parent', 'admin');
