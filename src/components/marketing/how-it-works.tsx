import { Upload, Palette, Eye, CreditCard } from 'lucide-react'

const STEPS = [
  {
    icon: Upload,
    title: 'Upload Photos',
    description: 'Upload 5-10 clear photos of your child. We use these to create personalized illustrations.',
  },
  {
    icon: Palette,
    title: 'Choose Story & Style',
    description: 'Pick from our curated story templates and choose cartoon or realistic illustration style.',
  },
  {
    icon: Eye,
    title: 'Preview Your Book',
    description: 'Review a watermarked preview of your personalized book before purchasing.',
  },
  {
    icon: CreditCard,
    title: 'Pay & Receive',
    description: 'Pay securely via UPI or card. Get instant PDF access or wait for your hardcover delivery.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          How It Works
        </h2>
        <p className="mt-4 text-gray-600">
          Create your child&apos;s personalized book in 4 simple steps.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div key={step.title} className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
                <step.icon className="h-7 w-7 text-primary-600" />
              </div>
              <span className="mt-3 text-xs font-bold text-primary-600">
                Step {index + 1}
              </span>
              <h3 className="mt-1 font-semibold text-gray-900">{step.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
