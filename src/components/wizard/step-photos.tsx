'use client'

import { useCallback, useState } from 'react'
import { useWizard } from './wizard-provider'
import { PhotoDropzone } from './photo-dropzone'
import { PhotoGrid, type UploadingFile } from './photo-grid'
import { Button } from '@/components/ui/button'
import { UPLOAD_LIMITS } from '@/lib/constants'

export function StepPhotos() {
  const { book, images, addImage, removeImage, updateBook, goNext } = useWizard()
  const [uploading, setUploading] = useState<UploadingFile[]>([])
  const [error, setError] = useState<string | null>(null)

  const maxRemaining = UPLOAD_LIMITS.max_images - images.length - uploading.length
  const canProceed = images.length >= UPLOAD_LIMITS.min_images && uploading.length === 0

  const handleFilesAccepted = useCallback(
    async (files: File[]) => {
      setError(null)

      for (const file of files) {
        const tempId = crypto.randomUUID()
        const preview = URL.createObjectURL(file)

        setUploading((prev) => [...prev, { id: tempId, name: file.name, preview, progress: 0 }])

        try {
          const urlRes = await fetch(`/api/books/${book.id}/upload-url`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              content_type: file.type,
              size_bytes: file.size,
            }),
          })

          if (!urlRes.ok) {
            const err = await urlRes.json()
            throw new Error(err.error || 'Failed to get upload URL')
          }

          const { signedUrl, storagePath } = await urlRes.json()

          setUploading((prev) =>
            prev.map((u) => (u.id === tempId ? { ...u, progress: 30 } : u))
          )

          const uploadRes = await fetch(signedUrl, {
            method: 'PUT',
            headers: { 'Content-Type': file.type },
            body: file,
          })

          if (!uploadRes.ok) throw new Error('Upload failed')

          setUploading((prev) =>
            prev.map((u) => (u.id === tempId ? { ...u, progress: 70 } : u))
          )

          let width: number | undefined
          let height: number | undefined
          try {
            const bitmap = await createImageBitmap(file)
            width = bitmap.width
            height = bitmap.height
            bitmap.close()
          } catch {
            // Dimensions optional
          }

          const confirmRes = await fetch(`/api/books/${book.id}/images`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storage_path: storagePath,
              mime_type: file.type,
              size_bytes: file.size,
              width,
              height,
            }),
          })

          if (!confirmRes.ok) throw new Error('Failed to confirm upload')

          const image = await confirmRes.json()
          addImage(image)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Upload failed')
        } finally {
          setUploading((prev) => prev.filter((u) => u.id !== tempId))
          URL.revokeObjectURL(preview)
        }
      }
    },
    [book.id, addImage]
  )

  const handleRemove = useCallback(
    async (imageId: string) => {
      removeImage(imageId)
      await fetch(`/api/books/${book.id}/images/${imageId}`, { method: 'DELETE' })
    },
    [book.id, removeImage]
  )

  const handleNext = useCallback(async () => {
    await updateBook({ wizard_step: 1 })
    goNext()
  }, [updateBook, goNext])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Upload Photos</h2>
        <p className="mt-1 text-sm text-gray-600">
          Upload {UPLOAD_LIMITS.min_images}–{UPLOAD_LIMITS.max_images} clear photos of your child.
          Include front-facing, side, and full-body shots for best results.
        </p>
      </div>

      <PhotoDropzone
        onFilesAccepted={handleFilesAccepted}
        disabled={uploading.length > 0}
        maxRemaining={maxRemaining}
      />

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <PhotoGrid images={images} uploading={uploading} onRemove={handleRemove} />

      <div className="flex items-center justify-between pt-4">
        <p className="text-sm text-gray-500">
          {images.length} of {UPLOAD_LIMITS.min_images}–{UPLOAD_LIMITS.max_images} photos
        </p>
        <Button onClick={handleNext} disabled={!canProceed}>
          Next
        </Button>
      </div>
    </div>
  )
}
