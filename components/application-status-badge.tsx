'use client'

import { Badge } from '@/components/ui/badge'
import { useTranslations } from 'next-intl'
import type { ApplicationStatus } from '../lib/application-schema'

const VARIANT: Record<ApplicationStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending:   'secondary',
  contacted: 'default',
  converted: 'default',
  rejected:  'destructive',
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const t = useTranslations('fitness.admin.status')
  return <Badge variant={VARIANT[status]}>{t(status)}</Badge>
}
