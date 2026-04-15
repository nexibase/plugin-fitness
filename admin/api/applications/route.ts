import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { APPLICATION_STATUSES } from '@/plugins/fitness/lib/application-schema'

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const statusParam = searchParams.get('status')

  const where =
    statusParam && (APPLICATION_STATUSES as readonly string[]).includes(statusParam)
      ? { status: statusParam }
      : {}

  try {
    const applications = await prisma.fitnessApplication.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ applications })
  } catch (err) {
    console.error('[fitness] failed to list applications:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
