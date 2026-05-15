'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UPLOAD_LIMITS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Camera, Upload } from 'lucide-react'

interface PhotoDropzoneProps {
  onFilesAccepted: (files: File[]) => void
  disabled?: boolean
  maxRemaining: number
}

export function PhotoDropzone({ onFilesAccepted, disabled, maxRemaining }: PhotoDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onFilesAccepted(acceptedFiles.slice(0, maxRemaining))
    },
    [onFilesAccepted, maxRemaining]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    maxSize: UPLOAD_LIMITS.max_file_size_bytes,
    maxFiles: maxRemaining,
    disabled: disabled || maxRemaining <= 0,
  })

  if (maxRemaining <= 0) return null

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors',
        isDragActive
          ? 'border-primary-500 bg-primary-50'
          : 'border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/50',
        disabled && 'pointer-events-none opacity-50'
      )}
    >
      <input {...getInputProps()} capture="environment" />
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
        {isDragActive ? (
          <Upload className="h-6 w-6 text-primary-600" />
        ) : (
          <Camera className="h-6 w-6 text-primary-600" />
        )}
      </div>
      <p className="mt-3 text-sm font-medium text-gray-700">
        {isDragActive ? 'Drop photos here' : 'Tap to upload or drag photos'}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        JPEG or PNG, up to 10MB each · {maxRemaining} more allowed
      </p>
    </div>
  )
}
