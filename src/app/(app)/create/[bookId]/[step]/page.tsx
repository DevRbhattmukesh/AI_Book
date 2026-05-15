import { wizardStepSchema } from '@/lib/validations/book'
import { notFound } from 'next/navigation'
import { StepPhotos } from '@/components/wizard/step-photos'
import { StepStory } from '@/components/wizard/step-story'
import { StepStyle } from '@/components/wizard/step-style'
import { StepReview } from '@/components/wizard/step-review'

const STEP_COMPONENTS = {
  photos: StepPhotos,
  story: StepStory,
  style: StepStyle,
  review: StepReview,
} as const

export default async function WizardStepPage({
  params,
}: {
  params: Promise<{ bookId: string; step: string }>
}) {
  const { step } = await params
  const parsed = wizardStepSchema.safeParse(step)
  if (!parsed.success) notFound()

  const StepComponent = STEP_COMPONENTS[parsed.data]
  return <StepComponent />
}
