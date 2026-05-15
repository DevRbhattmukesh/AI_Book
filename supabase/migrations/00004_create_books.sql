CREATE TABLE public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  template_id UUID REFERENCES public.templates(id),
  draft_name TEXT,
  child_name TEXT,
  child_age INT CHECK (child_age IS NULL OR child_age BETWEEN 1 AND 17),
  style avatar_style,
  status book_status NOT NULL DEFAULT 'draft',
  wizard_step INT NOT NULL DEFAULT 1 CHECK (wizard_step BETWEEN 1 AND 6),
  page_count INT CHECK (page_count IS NULL OR page_count BETWEEN 10 AND 20),
  consent_version TEXT,
  consent_at TIMESTAMPTZ,
  consent_guardian_name TEXT,
  consent_ip TEXT,
  consent_user_agent TEXT,
  preview_pdf_path TEXT,
  final_pdf_path TEXT,
  preview_ready_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  error_code TEXT,
  error_message TEXT,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_books_user_id ON public.books(user_id);
CREATE INDEX idx_books_status ON public.books(status);
CREATE INDEX idx_books_template ON public.books(template_id);

CREATE TRIGGER books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
