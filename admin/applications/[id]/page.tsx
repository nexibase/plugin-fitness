'use client'

import { useEffect, useState, useCallback, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Sidebar } from '@/components/admin/Sidebar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Trash2, ArrowLeft } from 'lucide-react'
import { getPlanById } from '@/plugins/fitness/lib/plans'
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from '@/plugins/fitness/lib/application-schema'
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

export default function FitnessAdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const t = useTranslations('fitness.admin')
  const router = useRouter()

  const [app, setApp] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [noteDraft, setNoteDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/fitness/applications/${id}`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { application: Application }
      setApp(data.application)
      setNoteDraft(data.application.note ?? '')
    } catch (err) {
      console.error('failed to load application:', err)
      setApp(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  async function changeStatus(next: ApplicationStatus) {
    if (!app || app.status === next || saving) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/fitness/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { application: Application }
      setApp(data.application)
    } catch (err) {
      console.error('failed to update status:', err)
    } finally {
      setSaving(false)
    }
  }

  async function saveNote() {
    if (!app || saving) return
    setSaving(true)
    setSavedFlash(false)
    try {
      const res = await fetch(`/api/admin/fitness/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteDraft }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { application: Application }
      setApp(data.application)
      setSavedFlash(true)
      setTimeout(() => setSavedFlash(false), 2000)
    } catch (err) {
      console.error('failed to save note:', err)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (deleting) return
    if (!confirm(t('confirmDelete'))) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/fitness/applications/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(String(res.status))
      router.push('/admin/fitness/applications')
    } catch (err) {
      console.error('failed to delete:', err)
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="flex items-center justify-center gap-2 p-12 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t('loading')}
          </div>
        </main>
      </div>
    )
  }

  if (!app) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-6">
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/fitness/applications">
              <ArrowLeft className="mr-1 h-4 w-4" />
              {t('backToList')}
            </Link>
          </Button>
          <p className="mt-6 text-muted-foreground">{t('empty')}</p>
        </main>
      </div>
    )
  }

  const plan = getPlanById(app.planId)

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/fitness/applications">
            <ArrowLeft className="mr-1 h-4 w-4" />
            {t('backToList')}
          </Link>
        </Button>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('applicantSection')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>{t('columns.name')}:</strong> {app.name}</div>
              <div><strong>{t('columns.phone')}:</strong> {app.phone}</div>
              <div><strong>Email:</strong> {app.email ?? '—'}</div>
              <div><strong>{t('columns.created')}:</strong> {new Date(app.createdAt).toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('planSection')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>{plan?.name ?? app.planId}</strong></div>
              {plan && (
                <div className="text-muted-foreground">
                  ${plan.priceUSD} / {plan.durationMonths}mo
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{t('statusSection')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center gap-2">
                <ApplicationStatusBadge status={app.status} />
              </div>
              <div className="flex flex-wrap gap-2">
                {APPLICATION_STATUSES.map((s) => (
                  <Button
                    key={s}
                    variant={app.status === s ? 'default' : 'outline'}
                    size="sm"
                    disabled={app.status === s || saving}
                    onClick={() => changeStatus(s)}
                  >
                    {t(`status.${s}`)}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{t('memoSection')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={t('memoPlaceholder')}
                rows={5}
              />
              <div className="flex items-center gap-3">
                <Button onClick={saveNote} disabled={saving}>
                  {t('save')}
                </Button>
                {savedFlash && <span className="text-sm text-muted-foreground">{t('saved')}</span>}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 border-destructive/40">
            <CardContent className="flex items-center justify-between p-4">
              <p className="text-sm text-muted-foreground">{t('confirmDelete')}</p>
              <Button variant="destructive" onClick={remove} disabled={deleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                {t('delete')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
