export interface ImageGenerationAdapter {
  generatePageImage(params: {
    prompt: string
    style: 'cartoon' | 'realistic'
    pageNumber: number
    width: number
    height: number
  }): Promise<{ buffer: Buffer; mimeType: 'image/png' | 'image/jpeg' }>
}
