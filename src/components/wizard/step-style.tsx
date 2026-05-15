'use client'

import { useCallback, useState } from 'react'
import { useWizard } from './wizard-provider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Paintbrush, Aperture } from 'lucide-react'

const STYLES = [
  {
    value: 'cartoon' as const,
    label: 'Cartoon',
    description: 'Bright, playful illustrations with bold outlines',
    icon: Paintbrush,
  },
  {
    value: 'realistic' as const,
    label: 'Realistic',
    description: 'Lifelike illustrations with detailed textures',
    icon: Aperture,
  },
]

export function StepStyle() {
  const { book, updateBook, goNext, goBack, isSaving } = useWizard()
  const [style, setStyle] = useState<'cartoon' | 'realistic' | null>(book.style)

  const handleNext = useCallback(async () => {
    if (!style) return
    await updateBook({ style, wizard_step: 3 })
    goNext()
  }, [style, updateBook, goNext])

  const handleBack = useCallback(async () => {
    if (style) {
      await updateBook({ style })
    }
    goBack()
  }, [style, updateBook, goBack])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Choose Art Style</h2>
        <p className="mt-1 text-sm text-gray-600">
          Pick the illustration style for your child&apos;s book.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {STYLES.map((s) => {
          const Icon = s.icon
          const isSelected = style === s.value
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => setStyle(s.value)}
              className={cn(
                'flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all',
                isSelected
                  ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-200'
                  : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/30'
              )}
            >
              <div
                className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full',
                  isSelected ? 'bg-primary-100' : 'bg-gray-100'
                )}
              >
                <Icon
                  className={cn(
                    'h-7 w-7',
                    isSelected ? 'text-primary-600' : 'text-gray-500'
                  )}
                />
              </div>
              <div className="text-center">
                <p className={cn('font-semibold', isSelected ? 'text-primary-700' : 'text-gray-900')}>
                  {s.label}
                </p>
                <p className="mt-1 text-xs text-gray-500">{s.description}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="secondary" onClick={handleBack} disabled={isSaving}>
          Back
        </Button>
        <Button onClick={handleNext} disabled={!style || isSaving}>
          Next
        </Button>
      </div>
    </div>
  )
}
