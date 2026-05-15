import { createAdminClient } from '@/lib/supabase/admin'

export async function createSignedUploadUrl(
  bookId: string,
  userId: string,
  filename: string
): Promise<{ signedUrl: string; storagePath: string }> {
  const admin = createAdminClient()
  const ext = filename.split('.').pop()?.toLowerCase() || 'jpg'
  const storagePath = `uploads/${userId}/${bookId}/${crypto.randomUUID()}.${ext}`

  const { data, error } = await admin.storage
    .from('book-images')
    .createSignedUploadUrl(storagePath)

  if (error || !data) {
    throw new Error(error?.message || 'Failed to create upload URL')
  }

  return { signedUrl: data.signedUrl, storagePath }
}

export async function deleteStorageFile(storagePath: string): Promise<void> {
  const admin = createAdminClient()
  const { error } = await admin.storage.from('book-images').remove([storagePath])
  if (error) {
    throw new Error(error.message)
  }
}
