import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { applicationUpdateSchema } from '@/plugins/fitness/lib/application-schema'

async function requireAdmin() {
  const session = await getSession()
  if (!session || session.role !== 'admin') return null
  return session
}

function parseId(raw: string) {
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id: raw } = await params
  const id = parseId(raw)
  if (id === null) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })

  try {
    const application = await prisma.fitnessApplication.findUnique({ where: { id } })
    if (!application) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ application })
  } catch (err) {
    console.error('[fitness] failed to fetch application:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id: raw } = await params
  const id = parseId(raw)
  if (id === null) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = applicationUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    )
  }

  try {
    const updated = await prisma.fitnessApplication.update({
      where: { id },
      data: {
        ...(parsed.data.status !== undefined && { status: parsed.data.status }),
        ...(parsed.data.note !== undefined && { note: parsed.data.note }),
      },
    })
    return NextResponse.json({ application: updated })
  } catch (err) {
    console.error('[fitness] failed to update application:', err)
    return NextResponse.json({ error: 'Not found or update failed' }, { status: 404 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id: raw } = await params
  const id = parseId(raw)
  if (id === null) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })

  try {
    await prisma.fitnessApplication.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[fitness] failed to delete application:', err)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
