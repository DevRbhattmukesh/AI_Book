import { PNG } from 'pngjs'
import type { ImageGenerationAdapter } from './types'

const PASTEL_PALETTE = [
  { r: 255, g: 179, b: 186 },
  { r: 255, g: 223, b: 186 },
  { r: 255, g: 255, b: 186 },
  { r: 186, g: 255, b: 201 },
  { r: 186, g: 225, b: 255 },
  { r: 219, g: 186, b: 255 },
  { r: 255, g: 186, b: 243 },
  { r: 186, g: 255, b: 255 },
  { r: 255, g: 209, b: 220 },
  { r: 204, g: 255, b: 229 },
  { r: 229, g: 204, b: 255 },
  { r: 255, g: 240, b: 186 },
  { r: 186, g: 240, b: 255 },
  { r: 255, g: 186, b: 210 },
  { r: 210, g: 255, b: 186 },
  { r: 186, g: 210, b: 255 },
]

const MOCK_DELAY_MS = 500

export class MockImageAdapter implements ImageGenerationAdapter {
  async generatePageImage(params: {
    prompt: string
    style: 'cartoon' | 'realistic'
    pageNumber: number
    width: number
    height: number
  }): Promise<{ buffer: Buffer; mimeType: 'image/png' }> {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))

    const color = PASTEL_PALETTE[params.pageNumber % PASTEL_PALETTE.length]
    const png = new PNG({ width: params.width, height: params.height })

    for (let y = 0; y < params.height; y++) {
      for (let x = 0; x < params.width; x++) {
        const idx = (params.width * y + x) << 2
        png.data[idx] = color.r
        png.data[idx + 1] = color.g
        png.data[idx + 2] = color.b
        png.data[idx + 3] = 255
      }
    }

    const buffer = PNG.sync.write(png)
    return { buffer, mimeType: 'image/png' }
  }
}
