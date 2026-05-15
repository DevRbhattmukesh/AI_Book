import type { PrintVendorAdapter } from './types'
import { MockPrintVendor } from './mock-vendor'

export function getPrintVendor(): PrintVendorAdapter {
  return new MockPrintVendor()
}
