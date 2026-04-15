'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Sidebar } from '@/components/admin/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Loader2, Eye } from 'lucide-react'
import { getPlanById } from '@/plugins/fitness/lib/plans'
import type { ApplicationStatus } from '@/plugins/fitness/lib/application-schema'
import { ApplicationStatusBadge } from '@/plugins/fitness/components/application-status-badge'

interface Application {
  id: number
  name: string
  phone: string
  email: string | null
  planId: string
  status: ApplicationStatus
  note: string | null
  createdAt: string
  updatedAt: string
}

export default function FitnessAdminApplicationsPage() {
  const t = useTranslations('fitness.admin')
  const [rows, setRows] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const res = await fetch('/api/admin/fitness/applications')
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { applications: Application[] }
      setRows(data.applications)
    } catch (err) {
      console.error('failed to load applications:', err)
      setRows([])
      setLoadFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6">
        <h1 className="mb-6 text-2xl font-bold">{t('listTitle')}</h1>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('loading')}
              </div>
            ) : loadFailed ? (
              <div className="p-12 text-center text-destructive">{t('loadError')}</div>
            ) : rows.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">{t('empty')}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('columns.created')}</TableHead>
                    <TableHead>{t('columns.name')}</TableHead>
                    <TableHead>{t('columns.phone')}</TableHead>
                    <TableHead>{t('columns.plan')}</TableHead>
                    <TableHead>{t('columns.status')}</TableHead>
                    <TableHead className="w-20 text-right">{t('columns.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const plan = getPlanById(row.planId)
                    return (
                      <TableRow key={row.id}>
                        <TableCell className="whitespace-nowrap">
                          {new Date(row.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.phone}</TableCell>
                        <TableCell>{plan?.name ?? row.planId}</TableCell>
                        <TableCell>
                          <ApplicationStatusBadge status={row.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild size="sm" variant="ghost">
                            <Link href={`/admin/fitness/applications/${row.id}`}>
                              <Eye className="mr-1 h-4 w-4" />
                              {t('view')}
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
