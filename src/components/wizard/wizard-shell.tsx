'use client'

import { WIZARD_STEPS, type WizardStep } from '@/lib/validations/book'
import { cn } from '@/lib/utils'
import { useWizard } from './wizard-provider'
import { Camera, User, Palette, CheckCircle } from 'lucide-react'

const STEP_META: Record<WizardStep, { label: string; shortLabel: string; icon: React.ElementType }> = {
  photos: { label: 'Photos', shortLabel: 'Photos', icon: Camera },
  story: { label: 'Story Details', shortLabel: 'Story', icon: User },
  style: { label: 'Art Style', shortLabel: 'Style', icon: Palette },
  review: { label: 'Review & Submit', shortLabel: 'Review', icon: CheckCircle },
}

export function WizardShell({ children }: { children: React.ReactNode }) {
  const { currentStepIndex } = useWizard()

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <nav className="mb-8">
        <ol className="flex items-center justify-between">
          {WIZARD_STEPS.map((step, index) => {
            const meta = STEP_META[step]
            const Icon = meta.icon
            const isActive = index === currentStepIndex
            const isCompleted = index < currentStepIndex

            return (
              <li key={step} className="flex flex-1 items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors',
                      isActive && 'border-primary-600 bg-primary-600 text-white',
                      isCompleted && 'border-primary-600 bg-primary-50 text-primary-600',
                      !isActive && !isCompleted && 'border-gray-300 bg-white text-gray-400'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isActive && 'text-primary-600',
                      isCompleted && 'text-primary-600',
                      !isActive && !isCompleted && 'text-gray-400'
                    )}
                  >
                    <span className="hidden sm:inline">{meta.label}</span>
                    <span className="sm:hidden">{meta.shortLabel}</span>
                  </span>
                </div>
                {index < WIZARD_STEPS.length - 1 && (
                  <div
                    className={cn(
                      'mx-2 h-0.5 flex-1',
                      index < currentStepIndex ? 'bg-primary-600' : 'bg-gray-200'
                    )}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="min-h-[400px]">{children}</div>
    </div>
  )
}
