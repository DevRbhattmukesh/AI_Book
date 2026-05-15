export const SITE_NAME = 'StorySnap'
export const SITE_DESCRIPTION = 'Personalized AI Illustrated Books for Kids'

export const PRICING = {
  ebook: {
    amount_paise: parseInt(process.env.ECOPY_PRICE_PAISE || '35000', 10),
    display: '₹350',
    label: 'E-Book (PDF)',
  },
  hardcover: {
    amount_paise: parseInt(process.env.HARDCOVER_PRICE_PAISE || '55000', 10),
    display: '₹550',
    label: 'Hardcover Book',
  },
} as const

export const UPLOAD_LIMITS = {
  min_images: 5,
  max_images: 10,
  max_file_size_bytes: 10 * 1024 * 1024, // 10MB
  allowed_mime_types: ['image/jpeg', 'image/png'] as const,
} as const

export const BOOK_PAGE_LIMITS = {
  min: 10,
  max: 20,
} as const

export const GENERATION = {
  max_attempts: 3,
  poll_interval_ms: 3000,
} as const

export const CONSENT_VERSION = 'v1.0'
