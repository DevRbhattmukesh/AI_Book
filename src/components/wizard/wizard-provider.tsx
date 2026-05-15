'use client'

import { createContext, useCallback, useContext, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { WIZARD_STEPS, type WizardStep } from '@/lib/validations/book'
import type { Database } from '@/types/database'

type BookRow = Database['public']['Tables']['books']['Row']
type ImageRow = Database['public']['Tables']['images']['Row']

interface WizardContextValue {
  book: BookRow
  images: ImageRow[]
  currentStep: WizardStep
  currentStepIndex: number
  isSaving: boolean
  updateBook: (fields: Record<string, unknown>) => Promise<void>
  addImage: (image: ImageRow) => void
  removeImage: (imageId: string) => void
  goToStep: (step: WizardStep) => void
  goNext: () => void
  goBack: () => void
}

const WizardContext = createContext<WizardContextValue | null>(null)

export function useWizard() {
  const ctx = useContext(WizardContext)
  if (!ctx) throw new Error('useWizard must be used within WizardProvider')
  return ctx
}

interface WizardProviderProps {
  initialBook: BookRow & { images: ImageRow[] }
  children: React.ReactNode
}

export function WizardProvider({ initialBook, children }: WizardProviderProps) {
  const { images: initialImages, ...bookData } = initialBook
  const [book, setBook] = useState<BookRow>(bookData)
  const [images, setImages] = useState<ImageRow[]>(initialImages)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const params = useParams()

  const currentStep = (params.step as WizardStep) || 'photos'
  const currentStepIndex = WIZARD_STEPS.indexOf(currentStep)

  const updateBook = useCallback(async (fields: Record<string, unknown>) => {
    setIsSaving(true)
    try {
      const res = await fetch(`/api/books/${book.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      if (res.ok) {
        const updated = await res.json()
        setBook(updated)
      }
    } finally {
      setIsSaving(false)
    }
  }, [book.id])

  const addImage = useCallback((image: ImageRow) => {
    setImages((prev) => [...prev, image])
  }, [])

  const removeImage = useCallback((imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
  }, [])

  const goToStep = useCallback((step: WizardStep) => {
    router.push(`/create/${book.id}/${step}`)
  }, [router, book.id])

  const goNext = useCallback(() => {
    const nextIndex = currentStepIndex + 1
    if (nextIndex < WIZARD_STEPS.length) {
      goToStep(WIZARD_STEPS[nextIndex])
    }
  }, [currentStepIndex, goToStep])

  const goBack = useCallback(() => {
    const prevIndex = currentStepIndex - 1
    if (prevIndex >= 0) {
      goToStep(WIZARD_STEPS[prevIndex])
    }
  }, [currentStepIndex, goToStep])

  return (
    <WizardContext.Provider
      value={{
        book,
        images,
        currentStep,
        currentStepIndex,
        isSaving,
        updateBook,
        addImage,
        removeImage,
        goToStep,
        goNext,
        goBack,
      }}
    >
      {children}
    </WizardContext.Provider>
  )
}
