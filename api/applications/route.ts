import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { applicationCreateSchema } from '@/plugins/fitness/lib/application-schema'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = applicationCreateSchema.safeParse(body)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || '_'
      if (!errors[key]) errors[key] = issue.message
    }
    return NextResponse.json({ error: 'Validation failed', errors }, { status: 400 })
  }

  try {
    const created = await prisma.fitnessApplication.create({
      data: {
        name:   parsed.data.name,
        phone:  parsed.data.phone,
        email:  parsed.data.email ?? null,
        planId: parsed.data.planId,
      },
      select: { id: true },
    })
    return NextResponse.json({ id: created.id }, { status: 201 })
  } catch (err) {
    console.error('[fitness] failed to create application:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
