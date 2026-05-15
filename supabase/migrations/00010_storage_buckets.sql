-- Create private storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('child-originals', 'child-originals', false, 10485760, ARRAY['image/jpeg', 'image/png']),
  ('child-processed', 'child-processed', false, 10485760, ARRAY['image/jpeg', 'image/png']),
  ('book-previews', 'book-previews', false, 52428800, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('book-finals', 'book-finals', false, 52428800, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('demo-assets', 'demo-assets', true, 10485760, ARRAY['image/jpeg', 'image/png', 'application/pdf']);

-- =============================================================================
-- Storage RLS policies
-- =============================================================================

-- child-originals: users can upload to their own folder
CREATE POLICY "Users upload own photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'child-originals'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users read own photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'child-originals'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'child-originals'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- book-previews: users can read their own previews
CREATE POLICY "Users read own previews"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'book-previews'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- book-finals: users can read their own finals (post-payment)
CREATE POLICY "Users read own finals"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'book-finals'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- demo-assets: public read (bucket is already public)
CREATE POLICY "Anyone can read demo assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'demo-assets');
