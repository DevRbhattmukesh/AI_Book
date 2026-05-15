'use client'

import { X } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { Database } from '@/types/database'

type ImageRow = Database['public']['Tables']['images']['Row']

interface UploadingFile {
  id: string
  name: string
  preview: string
  progress: number
}

interface PhotoGridProps {
  images: ImageRow[]
  uploading: UploadingFile[]
  onRemove: (imageId: string) => void
}

export function PhotoGrid({ images, uploading, onRemove }: PhotoGridProps) {
  if (images.length === 0 && uploading.length === 0) return null

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {images.map((image) => (
        <div key={image.id} className="group relative aspect-square overflow-hidden rounded-lg">
          <img
            src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/book-images/${image.storage_path}`}
            alt=""
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onRemove(image.id)}
            className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}

      {uploading.map((file) => (
        <div
          key={file.id}
          className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-gray-100"
        >
          <img
            src={file.preview}
            alt=""
            className={cn('h-full w-full object-cover', file.progress < 100 && 'opacity-50')}
          />
          {file.progress < 100 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Spinner size="sm" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export type { UploadingFile }
