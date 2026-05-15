import { processJobs } from '@/lib/generation/process'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-process-secret')
  const expectedSecret = process.env.GENERATION_SECRET

  if (expectedSecret && secret !== expectedSecret) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const result = await processJobs()
  return NextResponse.json(result)
}
