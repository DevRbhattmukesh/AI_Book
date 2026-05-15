export interface PrintJobInput {
  orderId: string
  bookId: string
  pdfPath: string
  productType: 'hardcover'
  shippingName: string
  shippingPhone: string
  shippingAddress: {
    line1: string
    line2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
}

export interface PrintJobStatus {
  status: 'pending' | 'accepted' | 'printing' | 'shipped' | 'delivered' | 'failed'
  trackingNumber?: string
  estimatedDelivery?: string
  errorMessage?: string
}

export interface PrintVendorAdapter {
  submitJob(input: PrintJobInput): Promise<{ vendorJobId: string }>
  getJobStatus(vendorJobId: string): Promise<PrintJobStatus>
}
