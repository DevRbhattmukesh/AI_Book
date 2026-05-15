CREATE TABLE public.templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  theme TEXT NOT NULL,
  age_band TEXT,
  page_count INT NOT NULL CHECK (page_count BETWEEN 10 AND 20),
  is_active BOOLEAN NOT NULL DEFAULT true,
  cover_spec JSONB NOT NULL DEFAULT '{}',
  page_specs JSONB NOT NULL DEFAULT '[]',
  replacement_schema JSONB NOT NULL DEFAULT '{"placeholders": ["hero_name"]}',
  demo_preview_path TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_templates_slug ON public.templates(slug);
CREATE INDEX idx_templates_active ON public.templates(is_active) WHERE is_active = true;

CREATE TRIGGER templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
