'use client'

import { useCallback, useState } from 'react'
import { useWizard } from './wizard-provider'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function StepStory() {
  const { book, updateBook, goNext, goBack, isSaving } = useWizard()
  const [childName, setChildName] = useState(book.child_name || '')
  const [childAge, setChildAge] = useState(book.child_age?.toString() || '')
  const [draftName, setDraftName] = useState(book.draft_name || '')
  const [error, setError] = useState<string | null>(null)

  const canProceed = childName.trim().length >= 1

  const handleNext = useCallback(async () => {
    setError(null)
    const age = childAge ? parseInt(childAge, 10) : null
    if (age !== null && (age < 1 || age > 12)) {
      setError('Age must be between 1 and 12')
      return
    }

    await updateBook({
      child_name: childName.trim(),
      child_age: age,
      draft_name: draftName.trim() || null,
      wizard_step: 2,
    })
    goNext()
  }, [childName, childAge, draftName, updateBook, goNext])

  const handleBack = useCallback(async () => {
    await updateBook({
      child_name: childName.trim() || null,
      child_age: childAge ? parseInt(childAge, 10) : null,
      draft_name: draftName.trim() || null,
    })
    goBack()
  }, [childName, childAge, draftName, updateBook, goBack])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Story Details</h2>
        <p className="mt-1 text-sm text-gray-600">
          Tell us about your child so we can personalise their story.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="child-name" className="block text-sm font-medium text-gray-700">
            Child&apos;s Name <span className="text-red-500">*</span>
          </label>
          <Input
            id="child-name"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="e.g. Aarav"
            maxLength={50}
            className="mt-1"
          />
        </div>

        <div>
          <label htmlFor="child-age" className="block text-sm font-medium text-gray-700">
            Age (years)
          </label>
          <Input
            id="child-age"
            type="number"
            value={childAge}
            onChange={(e) => setChildAge(e.target.value)}
            placeholder="e.g. 5"
            min={1}
            max={12}
            className="mt-1"
          />
        </div>

        <div>
          <label htmlFor="draft-name" className="block text-sm font-medium text-gray-700">
            Book Title (optional)
          </label>
          <Input
            id="draft-name"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="e.g. Aarav's Dragon Adventure"
            maxLength={100}
            className="mt-1"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center justify-between pt-4">
        <Button variant="secondary" onClick={handleBack} disabled={isSaving}>
          Back
        </Button>
        <Button onClick={handleNext} disabled={!canProceed || isSaving}>
          Next
        </Button>
      </div>
    </div>
  )
}
