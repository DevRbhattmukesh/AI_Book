import type { PrintVendorAdapter, PrintJobInput, PrintJobStatus } from './types'

export class MockPrintVendor implements PrintVendorAdapter {
  async submitJob(input: PrintJobInput): Promise<{ vendorJobId: string }> {
    console.log('[MockPrintVendor] Submitting job:', {
      orderId: input.orderId,
      bookId: input.bookId,
      shipping: input.shippingName,
    })

    const vendorJobId = `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    return { vendorJobId }
  }

  async getJobStatus(vendorJobId: string): Promise<PrintJobStatus> {
    console.log('[MockPrintVendor] Checking status for:', vendorJobId)

    return {
      status: 'accepted',
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }
  }
}
