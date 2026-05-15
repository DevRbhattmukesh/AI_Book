CREATE TABLE public.images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL REFERENCES public.users(id),
  image_kind image_kind NOT NULL DEFAULT 'uploaded',
  input_role image_input_role,
  storage_path TEXT NOT NULL,
  mime_type TEXT,
  width INT,
  height INT,
  size_bytes BIGINT,
  sha256 TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  page_number INT,
  status image_status NOT NULL DEFAULT 'uploaded',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_images_book_id ON public.images(book_id);
CREATE INDEX idx_images_owner ON public.images(owner_user_id);
CREATE INDEX idx_images_kind ON public.images(image_kind);
