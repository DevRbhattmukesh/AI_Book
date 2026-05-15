import type { ImageGenerationAdapter } from './types'
import { MockImageAdapter } from './mock-adapter'

export function getImageAdapter(): ImageGenerationAdapter {
  return new MockImageAdapter()
}
