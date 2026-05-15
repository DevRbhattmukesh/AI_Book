'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useWizard } from './wizard-provider'
import { ConsentForm } from './consent-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CONSENT_VERSION } from '@/lib/constants'
import { Camera, User, Palette } from 'lucide-react'

export function StepReview() {
  const { book, images, updateBook, goBack, isSaving } = useWizard()
  const router = useRouter()
  const [consent, setConsent] = useState({ agreed: false, guardianName: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit =
    consent.agreed &&
    consent.guardianName.trim().length >= 2 &&
    !submitting &&
    !isSaving

  const handleSubmit = useCallback(async () => {
    setError(null)
    setSubmitting(true)
    try {
      await updateBook({
        consent_guardian_name: consent.guardianName.trim(),
        consent_version: CONSENT_VERSION,
        consent_at: new Date().toISOString(),
        consent_ip: 'client',
        consent_user_agent: navigator.userAgent,
        status: 'submitted',
        wizard_step: 4,
      })
      router.push('/dashboard')
    } catch {
      setError('Failed to submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }, [consent, updateBook, router])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Review & Submit</h2>
        <p className="mt-1 text-sm text-gray-600">
          Check everything looks good, then give consent to start generating your book.
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <Camera className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700">
            {images.length} photos uploaded
          </span>
          <Badge variant="success">{images.length} / 10</Badge>
        </div>

        <div className="flex items-center gap-3">
          <User className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700">
            {book.child_name}{book.child_age ? `, age ${book.child_age}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Palette className="h-4 w-4 text-gray-500" />
          <span className="text-sm capitalize text-gray-700">
            {book.style || 'No style selected'} style
          </span>
        </div>

        {book.draft_name && (
          <p className="text-sm text-gray-500">Title: {book.draft_name}</p>
        )}
      </Card>

      <ConsentForm
        onConsentChange={setConsent}
        initialGuardianName={book.consent_guardian_name || ''}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center justify-between pt-4">
        <Button variant="secondary" onClick={goBack} disabled={isSaving || submitting}>
          Back
        </Button>
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          {submitting ? 'Submitting…' : 'Submit for Generation'}
        </Button>
      </div>
    </div>
  )
}
