'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { CONSENT_VERSION } from '@/lib/constants'

interface ConsentFormProps {
  onConsentChange: (consent: { agreed: boolean; guardianName: string }) => void
  initialGuardianName?: string
}

export function ConsentForm({ onConsentChange, initialGuardianName }: ConsentFormProps) {
  const [agreed, setAgreed] = useState(false)
  const [guardianName, setGuardianName] = useState(initialGuardianName || '')

  const handleAgreedChange = (checked: boolean) => {
    setAgreed(checked)
    onConsentChange({ agreed: checked, guardianName })
  }

  const handleNameChange = (name: string) => {
    setGuardianName(name)
    onConsentChange({ agreed, guardianName: name })
  }

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-start gap-3">
        <input
          id="consent-checkbox"
          type="checkbox"
          checked={agreed}
          onChange={(e) => handleAgreedChange(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
        <label htmlFor="consent-checkbox" className="text-sm text-gray-700">
          I, as the parent/legal guardian, consent to the use of my child&apos;s photos
          for AI-powered book illustration generation. Photos are processed securely and
          used solely for creating this personalised book.
        </label>
      </div>

      <div>
        <label htmlFor="guardian-name" className="block text-sm font-medium text-gray-700">
          Guardian&apos;s Full Name
        </label>
        <Input
          id="guardian-name"
          value={guardianName}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Full legal name"
          maxLength={100}
          className="mt-1"
        />
      </div>

      <p className="text-xs text-gray-400">
        Consent version: {CONSENT_VERSION}
      </p>
    </div>
  )
}
