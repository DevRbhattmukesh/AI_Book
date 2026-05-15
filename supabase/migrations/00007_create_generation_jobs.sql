CREATE TABLE public.generation_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  job_type job_type NOT NULL,
  page_number INT,
  status job_status NOT NULL DEFAULT 'pending',
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3,
  provider TEXT,
  provider_request_id TEXT,
  prompt_hash TEXT,
  latency_ms INT,
  output_path TEXT,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  next_retry_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_jobs_book_id ON public.generation_jobs(book_id);
CREATE INDEX idx_jobs_status ON public.generation_jobs(status);
CREATE INDEX idx_jobs_pending ON public.generation_jobs(status, next_retry_at)
  WHERE status IN ('pending', 'failed');

CREATE TRIGGER generation_jobs_updated_at
  BEFORE UPDATE ON public.generation_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
