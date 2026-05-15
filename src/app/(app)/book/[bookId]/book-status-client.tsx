'use client'

import { useEffect, useState, useCallback } from 'react'
import { GENERATION } from '@/lib/constants'
import { FlipbookViewer } from '@/components/flipbook/flipbook-viewer'
import { PurchaseButtons } from '@/components/purchase/purchase-buttons'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, RefreshCw, CheckCircle } from 'lucide-react'

interface PageData {
  pageNumber: number
  imageUrl: string
}

interface StatusResponse {
  status: string
  progress: { total: number; completed: number; failed: number }
  errorMessage: string | null
  previewPdfUrl: string | null
  pages: PageData[]
}

interface BookStatusClientProps {
  bookId: string
  bookName: string
  userEmail: string
  initialStatus: string
}

const STATUS_BADGES: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'error' | 'info' }> = {
  submitted: { label: 'Submitted', variant: 'info' },
  queued: { label: 'Queued', variant: 'info' },
  generating: { label: 'Generating…', variant: 'warning' },
  preview_ready: { label: 'Preview Ready', variant: 'success' },
  payment_pending: { label: 'Awaiting Payment', variant: 'warning' },
  paid: { label: 'Paid', variant: 'success' },
  fulfilment_pending: { label: 'Preparing Download', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  generation_failed: { label: 'Failed', variant: 'error' },
}

export function BookStatusClient({ bookId, bookName, userEmail, initialStatus }: BookStatusClientProps) {
  const [status, setStatus] = useState(initialStatus)
  const [progress, setProgress] = useState({ total: 0, completed: 0, failed: 0 })
  const [pages, setPages] = useState<PageData[]>([])
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)

  const isGenerating = ['submitted', 'queued', 'generating'].includes(status)
  const isTerminal = ['preview_ready', 'generation_failed', 'paid', 'completed', 'fulfilment_pending'].includes(status)

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/generate/status/${bookId}`)
      if (!res.ok) return
      const data: StatusResponse = await res.json()
      setStatus(data.status)
      setProgress(data.progress)
      setPages(data.pages)
      setPreviewPdfUrl(data.previewPdfUrl)
      setErrorMessage(data.errorMessage)
    } catch {
      // Ignore network errors during polling
    }
  }, [bookId])

  useEffect(() => {
    fetchStatus()
    if (isTerminal) return

    const interval = setInterval(fetchStatus, GENERATION.poll_interval_ms)
    return () => clearInterval(interval)
  }, [fetchStatus, isTerminal])

  const handleRetry = async () => {
    setRetrying(true)
    try {
      const res = await fetch(`/api/generate/retry/${bookId}`, { method: 'POST' })
      if (res.ok) {
        setStatus('generating')
        setErrorMessage(null)
      }
    } finally {
      setRetrying(false)
    }
  }

  const badgeInfo = STATUS_BADGES[status] || { label: status.replace(/_/g, ' '), variant: 'default' as const }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-3">
        <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
        {isGenerating && <Spinner size="sm" />}
      </div>

      {isGenerating && progress.total > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Generating pages…</span>
            <span>{progress.completed} / {progress.total}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-primary-600 transition-all"
              style={{ width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {status === 'generation_failed' && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">
            {errorMessage || 'Generation failed. Please try again.'}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3 gap-2"
            onClick={handleRetry}
            disabled={retrying}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {retrying ? 'Retrying…' : 'Retry Generation'}
          </Button>
        </div>
      )}

      {(status === 'preview_ready' || status === 'payment_pending') && pages.length > 0 && (
        <div className="space-y-6">
          <FlipbookViewer
            pages={pages.map((p) => ({
              pageNumber: p.pageNumber,
              text: '',
              bgColor: '#ffffff',
              imageUrl: p.imageUrl,
            }))}
          />

          {previewPdfUrl && (
            <div className="flex justify-center">
              <a href={previewPdfUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Download Preview (Watermarked)
                </Button>
              </a>
            </div>
          )}

          <PurchaseButtons bookId={bookId} bookName={bookName} userEmail={userEmail} />
        </div>
      )}

      {(status === 'paid' || status === 'fulfilment_pending' || status === 'completed') && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-800">
              Payment successful! Your book is being prepared.
            </p>
          </div>

          {pages.length > 0 && (
            <FlipbookViewer
              pages={pages.map((p) => ({
                pageNumber: p.pageNumber,
                text: '',
                bgColor: '#ffffff',
                imageUrl: p.imageUrl,
              }))}
            />
          )}
        </div>
      )}
    </div>
  )
}
